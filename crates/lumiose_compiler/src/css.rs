//! The compiler side of the CSS pipeline (spec §4.6, decisions 12 and 14): scope tokens per
//! placement, element inventories for the unused-selector check, and the `lumiose_css` call.
//!
//! - **Tokens.** A top-level block gives the file the token `scope_token(path)`. A block in a
//!   component's JSX scopes to its enclosing element's subtree (decision-23): each element (or
//!   fragment) that directly contains blocks gets a token, shared by its blocks, and the codegen
//!   stamps it on that element and every element lexically inside it in the component. The
//!   first such element of a component (by position) has `scope_token(path, name)`, so a
//!   component styled under its root keeps its token; the k-th after it has
//!   `scope_token(path, "name#k")`. `path` is the module id relative to the project root, so
//!   tokens are stable across machines.
//! - **Scopes.** Blocks under a root element of the component's JSX (one not nested in other JSX)
//!   reach `lumiose_css` as [`Scope::Component`]; blocks under any other element as
//!   [`Scope::Subtree`], with the tokens of the enclosing style-bearing elements (`outer`), whose
//!   `@keyframes` they see, and the element's tag for messages (TASK-88).
//! - **Inventories.** Per token, the tags, static classes and ids of the scope's intrinsic
//!   elements, plus the classes passed to components (class passthrough). Anything computed at
//!   runtime (dynamic `class`/`id`, spreads, refs and attachments that may edit classes) marks
//!   the kind dynamic, which turns `LUM3005` off for it.

use std::collections::{BTreeMap, HashMap, HashSet};

use lumiose_css::{
    CssBlock, CssDiagnostic, CssInput, CssOutput, DEFAULT_NAMESPACE, ElementInventory, RefValue,
    ResolvedRef, Scope, ScopeSpecificity, ScopeStrategy, ScopeStyle, Targets, scope_token,
};
use oxc_ast::ast::*;
use oxc_ast_visit::{Visit, walk};
use oxc_span::GetSpan;
use oxc_syntax::scope::ScopeFlags;

use crate::analyze::{Analysis, property_key_name};
use crate::codegen::client::{ScopeTokens, SubtreeScope, tag_name};
use crate::diagnostics::{Code, Diagnostic, Fix, Label, Severity, TextEdit};
use crate::prepare::{ConstValue, ResolvedStyleRef};
use crate::scanner::{Placement, StyleBlock};
use crate::span::Span;

/// CSS output options.
#[derive(Debug, Clone, Default)]
pub struct CssOptions {
    /// Browser targets for nesting lowering and prefixing; the default keeps modern syntax.
    pub targets: Targets,
    pub minify: bool,
    /// How elements carry scope tokens and how scoped selectors match them (decision-85).
    pub scoped: ScopedStyles,
}

/// The `scopedStyles` option (decision-85): the owned form of [`ScopeStyle`].
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct ScopedStyles {
    pub strategy: ScopeStrategy,
    pub specificity: ScopeSpecificity,
    /// Validated by the host with [`lumiose_css::validate_namespace`].
    pub namespace: String,
}

impl Default for ScopedStyles {
    fn default() -> Self {
        Self {
            strategy: ScopeStrategy::default(),
            specificity: ScopeSpecificity::default(),
            namespace: DEFAULT_NAMESPACE.to_owned(),
        }
    }
}

impl ScopedStyles {
    pub fn style(&self) -> ScopeStyle<'_> {
        ScopeStyle {
            strategy: self.strategy,
            specificity: self.specificity,
            namespace: &self.namespace,
        }
    }
}

/// The scopes of a file's blocks and the tokens the codegen stamps.
#[derive(Debug, Default)]
pub struct ScopePlan {
    pub tokens: ScopeTokens,
    /// One entry per extractable block (not SVG, not in an expression position, not outside
    /// every component).
    blocks: Vec<CssBlock>,
    /// Bare tokens by marker (`data-lum-<token>` or `lum-<token>`), for the inventories.
    bare: HashMap<String, String>,
    style: ScopedStyles,
}

impl ScopePlan {
    pub fn new(
        blocks: &[StyleBlock],
        program: &Program<'_>,
        analysis: &Analysis,
        path: &str,
        style: &ScopedStyles,
    ) -> Self {
        let mut plan = Self {
            style: style.clone(),
            ..Self::default()
        };
        let elements = ElementSpans::collect(program, blocks);
        // Scoped component blocks with their component and enclosing element; tokens are
        // assigned once every style-bearing element of a component is known.
        let mut scoped: Vec<(usize, String, Element)> = Vec::new();
        for block in blocks {
            if block.svg {
                continue;
            }
            let scope = match &block.placement {
                Placement::Expression => continue,
                Placement::TopLevel if block.global => Scope::Global { component: None },
                Placement::TopLevel => {
                    let token = scope_token(path, None);
                    plan.tokens.file = Some(plan.register(&token));
                    Scope::File { token }
                }
                Placement::InJsx { parent } => {
                    // The innermost component around the block; a block outside every component
                    // is misplaced (`LUM3010`) and produces no CSS.
                    let Some(component) = analysis
                        .components
                        .iter()
                        .filter(|c| {
                            c.span.start <= block.span.start && block.span.end <= c.span.end
                        })
                        .min_by_key(|c| c.span.end - c.span.start)
                    else {
                        continue;
                    };
                    let name = component.name.clone();
                    if block.global {
                        Scope::Global {
                            component: Some(name),
                        }
                    } else {
                        // The parent's tag span is always an element of the parsed program;
                        // the block itself stands in when it is not (it never is stamped).
                        let element = elements.get(parent.span.start).unwrap_or(Element {
                            span: block.span,
                            tag: String::new(),
                            root: true,
                        });
                        scoped.push((plan.blocks.len(), name.clone(), element));
                        Scope::Component {
                            name,
                            token: String::new(),
                        }
                    }
                }
            };
            plan.blocks.push(CssBlock {
                content: lumiose_css::Span::new(block.content.start, block.content.end),
                scope,
                svg: false,
            });
        }
        plan.assign_subtree_tokens(&scoped, path);
        plan
    }

    /// One token per style-bearing element of each component, in element order (see the module
    /// docs), given to the element's blocks and to the codegen as a subtree scope. Blocks under
    /// a nested element become [`Scope::Subtree`]s.
    fn assign_subtree_tokens(&mut self, scoped: &[(usize, String, Element)], path: &str) {
        let mut by_component: BTreeMap<&str, Vec<Span>> = BTreeMap::new();
        for (_, name, element) in scoped {
            let elements = by_component.entry(name).or_default();
            if !elements.contains(&element.span) {
                elements.push(element.span);
            }
        }
        let mut tokens: HashMap<(&str, Span), String> = HashMap::new();
        for (name, elements) in &mut by_component {
            elements.sort_by_key(|span| (span.start, std::cmp::Reverse(span.end)));
            for (k, element) in elements.iter().enumerate() {
                let token = if k == 0 {
                    scope_token(path, Some(name))
                } else {
                    scope_token(path, Some(&format!("{name}#{k}")))
                };
                let attribute = self.register(&token);
                self.tokens
                    .components
                    .entry((*name).to_owned())
                    .or_default()
                    .push(SubtreeScope {
                        attribute,
                        span: *element,
                    });
                tokens.insert((name, *element), token);
            }
        }
        for (index, name, element) in scoped {
            let token = tokens[&(name.as_str(), element.span)].clone();
            self.blocks[*index].scope = if element.root {
                Scope::Component {
                    name: name.clone(),
                    token,
                }
            } else {
                // Elements are sorted outermost first among those starting together.
                let outer = by_component[name.as_str()]
                    .iter()
                    .filter(|span| {
                        **span != element.span
                            && span.start <= element.span.start
                            && element.span.end <= span.end
                    })
                    .map(|span| tokens[&(name.as_str(), *span)].clone())
                    .collect();
                Scope::Subtree {
                    name: name.clone(),
                    token,
                    outer,
                    element: element.tag.clone(),
                }
            };
        }
    }

    fn register(&mut self, token: &str) -> String {
        let marker = self.style.style().marker(token);
        self.bare.insert(marker.clone(), token.to_owned());
        marker
    }

    /// True when the file has CSS to process.
    pub fn has_css(&self) -> bool {
        !self.blocks.is_empty()
    }
}

/// Collects the element inventories of every scope token from the (type-stripped) program.
/// `class_attribute` is the attribute that holds classes: `class` in Lumiose, `className` for
/// React through `@lumiose/stsx` (decision-86).
pub fn inventories(
    program: &Program<'_>,
    analysis: &Analysis,
    plan: &ScopePlan,
    class_attribute: &str,
) -> Vec<ElementInventory> {
    if plan.bare.is_empty() {
        return Vec::new();
    }
    let mut collector = InventoryCollector {
        analysis,
        tokens: &plan.tokens,
        class_attribute,
        components: Vec::new(),
        inventories: BTreeMap::new(),
    };
    collector.visit_program(program);
    collector
        .inventories
        .into_iter()
        .filter_map(|(attribute, mut inventory)| {
            inventory.token = plan.bare.get(&attribute)?.clone();
            Some(inventory)
        })
        .collect()
}

/// Runs `lumiose_css` over the file's blocks.
pub fn process(
    source: &str,
    filename: &str,
    plan: &ScopePlan,
    refs: &[ResolvedStyleRef],
    inventories: &[ElementInventory],
    options: &CssOptions,
    source_map: bool,
) -> (CssOutput, Vec<Diagnostic>) {
    let refs: Vec<ResolvedRef> = refs
        .iter()
        .filter_map(|reference| {
            let value = match reference.value.as_ref()? {
                ConstValue::String(value) => RefValue::String(value.clone()),
                ConstValue::Number(value) => RefValue::Number(*value),
            };
            Some(ResolvedRef {
                span: lumiose_css::Span::new(reference.span.start, reference.span.end),
                value,
            })
        })
        .collect();
    let input = CssInput {
        filename,
        source,
        blocks: &plan.blocks,
        refs: &refs,
        inventories,
        // `LUM3012` needs every stylesheet of the app (a property set here is often read by
        // another file's CSS), so it is left to a project-wide check.
        custom_properties_set: &[],
        scope_style: options.scoped.style(),
    };
    let output = lumiose_css::process(
        &input,
        &lumiose_css::CssOptions {
            targets: options.targets,
            minify: options.minify,
            source_map,
        },
    );
    let diagnostics = output.diagnostics.iter().filter_map(convert).collect();
    (output, diagnostics)
}

/// Start offsets of hyphenated references (`$brand-primary`): `lumiose_css` reports them
/// (`LUM3009`), so they are neither folded nor reported as non-constant.
pub fn hyphenated_refs(source: &str, blocks: &[StyleBlock]) -> HashSet<u32> {
    let mut starts = HashSet::new();
    for block in blocks {
        if block.svg || block.refs.is_empty() {
            continue;
        }
        let Some(css) = source.get(block.content.start as usize..block.content.end as usize) else {
            continue;
        };
        for site in lumiose_css::find_refs(css) {
            if site.hyphenated.is_some() {
                starts.insert(block.content.start + site.range.start as u32);
            }
        }
    }
    starts
}

fn convert(diagnostic: &CssDiagnostic) -> Option<Diagnostic> {
    let code = Code::from_id(diagnostic.code.id())?;
    let span = |span: lumiose_css::Span| Span::new(span.start, span.end);
    Some(Diagnostic {
        code,
        severity: match diagnostic.severity {
            lumiose_css::Severity::Error => Severity::Error,
            lumiose_css::Severity::Warning => Severity::Warning,
            lumiose_css::Severity::Hint => Severity::Hint,
        },
        message: diagnostic.message.clone(),
        span: span(diagnostic.span),
        labels: diagnostic
            .labels
            .iter()
            .map(|label| Label {
                span: span(label.span),
                message: label.message.clone(),
            })
            .collect(),
        help: diagnostic.help.clone(),
        fix: diagnostic.fix.as_ref().map(|fix| Fix {
            message: fix.message.clone(),
            edits: fix
                .edits
                .iter()
                .map(|edit| TextEdit {
                    span: span(edit.span),
                    text: edit.text.clone(),
                })
                .collect(),
        }),
    })
}

/// A JSX element or fragment that directly contains style blocks.
#[derive(Debug, Clone)]
struct Element {
    span: Span,
    /// The tag (`p`, `Card`), empty for a fragment.
    tag: String,
    /// Not nested in other JSX: a root of the component's JSX.
    root: bool,
}

/// The JSX elements and fragments that directly contain style blocks, by the start of their tag
/// name (fragments: of their `<>`), as the scanner reports parents.
#[derive(Default)]
struct ElementSpans {
    wanted: HashSet<u32>,
    spans: HashMap<u32, Element>,
    /// Depth of the JSX elements and fragments being visited.
    depth: u32,
}

impl ElementSpans {
    fn collect(program: &Program<'_>, blocks: &[StyleBlock]) -> Self {
        let mut collector = Self::default();
        for block in blocks {
            if let Placement::InJsx { parent } = &block.placement
                && !block.global
                && !block.svg
            {
                collector.wanted.insert(parent.span.start);
            }
        }
        if !collector.wanted.is_empty() {
            collector.visit_program(program);
        }
        collector
    }

    fn get(&self, tag_start: u32) -> Option<Element> {
        self.spans.get(&tag_start).cloned()
    }

    fn found(&mut self, key: u32, span: oxc_span::Span, tag: impl FnOnce() -> String) {
        if self.wanted.contains(&key) {
            let element = Element {
                span: span.into(),
                tag: tag(),
                root: self.depth == 0,
            };
            self.spans.insert(key, element);
        }
    }
}

impl<'a> Visit<'a> for ElementSpans {
    fn visit_jsx_element(&mut self, it: &JSXElement<'a>) {
        let name = &it.opening_element.name;
        self.found(name.span().start, it.span, || tag_name(name));
        self.depth += 1;
        walk::walk_jsx_element(self, it);
        self.depth -= 1;
    }

    fn visit_jsx_fragment(&mut self, it: &JSXFragment<'a>) {
        self.found(it.opening_fragment.span.start, it.span, String::new);
        self.depth += 1;
        walk::walk_jsx_fragment(self, it);
        self.depth -= 1;
    }
}

struct InventoryCollector<'o> {
    analysis: &'o Analysis,
    tokens: &'o ScopeTokens,
    class_attribute: &'o str,
    /// Names of the components being visited (innermost last).
    components: Vec<String>,
    /// By marker (`data-lum-…` or `lum-…`).
    inventories: BTreeMap<String, ElementInventory>,
}

/// What a JSX element contributes to the inventories of its scope.
#[derive(Default)]
struct Contribution {
    tag: Option<String>,
    classes: Vec<String>,
    component_classes: Vec<String>,
    ids: Vec<String>,
    dynamic_classes: bool,
    dynamic_ids: bool,
}

impl InventoryCollector<'_> {
    /// Records an element (its opening tag at `span`) in the inventories of its scopes.
    fn record(&mut self, span: oxc_span::Span, contribution: &Contribution) {
        let component = self.components.last().map(String::as_str);
        for attribute in self.tokens.at(component, span, false) {
            let inventory = self.inventories.entry(attribute).or_default();
            if let Some(tag) = &contribution.tag {
                inventory.tags.insert(tag.to_ascii_lowercase());
            }
            inventory
                .classes
                .extend(contribution.classes.iter().cloned());
            inventory
                .component_classes
                .extend(contribution.component_classes.iter().cloned());
            inventory.ids.extend(contribution.ids.iter().cloned());
            inventory.dynamic_classes |= contribution.dynamic_classes;
            inventory.dynamic_ids |= contribution.dynamic_ids;
        }
    }

    fn enter(&mut self, span_start: u32) -> bool {
        match self.analysis.component_at(span_start) {
            Some(component) => {
                self.components.push(component.name.clone());
                true
            }
            None => false,
        }
    }
}

impl<'a> Visit<'a> for InventoryCollector<'_> {
    fn visit_function(&mut self, it: &Function<'a>, flags: ScopeFlags) {
        let entered = self.enter(it.span.start);
        walk::walk_function(self, it, flags);
        if entered {
            self.components.pop();
        }
    }

    fn visit_arrow_function_expression(&mut self, it: &ArrowFunctionExpression<'a>) {
        let entered = self.enter(it.span.start);
        walk::walk_arrow_function_expression(self, it);
        if entered {
            self.components.pop();
        }
    }

    fn visit_jsx_opening_element(&mut self, it: &JSXOpeningElement<'a>) {
        let intrinsic = crate::codegen::client::is_intrinsic(&it.name);
        let mut contribution = Contribution {
            tag: intrinsic.then(|| crate::codegen::client::tag_name(&it.name)),
            ..Contribution::default()
        };
        for attribute in &it.attributes {
            match attribute {
                JSXAttributeItem::SpreadAttribute(_) => {
                    contribution.dynamic_classes = true;
                    contribution.dynamic_ids = true;
                }
                JSXAttributeItem::Attribute(attribute) => {
                    let JSXAttributeName::Identifier(name) = &attribute.name else {
                        continue;
                    };
                    match name.name.as_str() {
                        // Solid's `classList` toggles classes at runtime.
                        "classList" => contribution.dynamic_classes = true,
                        class if class == self.class_attribute => {
                            let mut classes = Vec::new();
                            let dynamic = !static_classes(attribute.value.as_ref(), &mut classes);
                            contribution.dynamic_classes |= dynamic;
                            if intrinsic {
                                contribution.classes.extend(classes);
                            } else {
                                contribution.component_classes.extend(classes);
                            }
                        }
                        "id" if intrinsic => {
                            let mut ids = Vec::new();
                            contribution.dynamic_ids |=
                                !static_strings(attribute.value.as_ref(), &mut ids);
                            contribution.ids.extend(ids);
                        }
                        // Code that receives the element may change its classes.
                        "ref" | "attach" if intrinsic => contribution.dynamic_classes = true,
                        _ => {}
                    }
                }
            }
        }
        self.record(it.span, &contribution);
        walk::walk_jsx_opening_element(self, it);
    }
}

/// Adds the class names of a `class` value to `out`; false when part of it is computed at
/// runtime.
fn static_classes(value: Option<&JSXAttributeValue<'_>>, out: &mut Vec<String>) -> bool {
    match value {
        None => true,
        Some(JSXAttributeValue::StringLiteral(literal)) => {
            out.extend(
                literal
                    .value
                    .as_str()
                    .unwrap_or_default()
                    .split_whitespace()
                    .map(str::to_owned),
            );
            true
        }
        Some(JSXAttributeValue::ExpressionContainer(container)) => {
            match container.expression.as_expression() {
                Some(expression) => class_expression(expression, out),
                None => true,
            }
        }
        Some(_) => false,
    }
}

fn class_expression(expression: &Expression<'_>, out: &mut Vec<String>) -> bool {
    match expression.get_inner_expression() {
        Expression::ObjectExpression(object) => {
            object.properties.iter().all(|property| match property {
                ObjectPropertyKind::ObjectProperty(property) if !property.key.is_computed() => {
                    match property_key_name(&property.key) {
                        Some(key) => {
                            out.extend(key.split_whitespace().map(str::to_owned));
                            true
                        }
                        None => false,
                    }
                }
                _ => false,
            })
        }
        Expression::ArrayExpression(array) => array.elements.iter().all(|element| {
            element
                .as_expression()
                .is_some_and(|expression| class_expression(expression, out))
        }),
        expression => string_leaves(expression, &mut |text| {
            out.extend(text.split_whitespace().map(str::to_owned));
        }),
    }
}

fn static_strings(value: Option<&JSXAttributeValue<'_>>, out: &mut Vec<String>) -> bool {
    match value {
        None => true,
        Some(JSXAttributeValue::StringLiteral(literal)) => {
            out.push(literal.value.as_str().unwrap_or_default().to_owned());
            true
        }
        Some(JSXAttributeValue::ExpressionContainer(container)) => {
            match container.expression.as_expression() {
                Some(expression) => {
                    string_leaves(expression, &mut |text| out.push(text.to_owned()))
                }
                None => true,
            }
        }
        Some(_) => false,
    }
}

/// Calls `f` with every string a conditional/logical expression of literals can produce; false
/// when a leaf is computed at runtime. `false`, `null` and `undefined` leaves add nothing.
fn string_leaves(expression: &Expression<'_>, f: &mut impl FnMut(&str)) -> bool {
    match expression.get_inner_expression() {
        Expression::StringLiteral(literal) => {
            f(literal.value.as_str().unwrap_or_default());
            true
        }
        Expression::TemplateLiteral(template) if template.expressions.is_empty() => {
            template
                .quasis
                .iter()
                .filter_map(|quasi| quasi.value.cooked.and_then(|cooked| cooked.as_str()))
                .for_each(&mut *f);
            true
        }
        Expression::ConditionalExpression(conditional) => {
            string_leaves(&conditional.consequent, f) && string_leaves(&conditional.alternate, f)
        }
        // `cond && "a"`: the condition is not a class; `a || "b"` / `a ?? "b"` may be `a`.
        Expression::LogicalExpression(logical) if logical.operator.is_and() => {
            string_leaves(&logical.right, f)
        }
        Expression::LogicalExpression(logical) => {
            string_leaves(&logical.left, f) && string_leaves(&logical.right, f)
        }
        Expression::BooleanLiteral(literal) => !literal.value,
        Expression::NullLiteral(_) => true,
        Expression::Identifier(identifier) => identifier.name == "undefined",
        _ => false,
    }
}
