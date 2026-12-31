//! The per-file pipeline: pre-pass, Lightning CSS parse, AST passes, merge, minify, print.

use std::collections::{BTreeSet, HashMap};
use std::panic::{AssertUnwindSafe, catch_unwind};
use std::sync::{Arc, RwLock};

use lightningcss::error::{ErrorLocation, ParserError};
use lightningcss::rules::CssRuleList;
use lightningcss::stylesheet::{MinifyOptions, ParserOptions, PrinterOptions, StyleSheet};
use parcel_sourcemap::SourceMap;

use crate::ast::{self, Renames};
use crate::clamp;
use crate::diagnostics::{CssCode, CssDiagnostic, Fix, TextEdit};
use crate::edits::{Edit, Rewritten};
use crate::lines::{LineIndex, Newlines};
use crate::prepass::{self, RefSite};
use crate::selector::{self, Rewrite, ScopeContext};
use crate::shield::{self, Shield};
use crate::values::Substitution;
use crate::{CssBlock, CssInput, CssOptions, CssOutput, RefValue, Scope, Span, sourcemap};

/// Processes the `<style>` blocks of one file into a single stylesheet. See the crate docs
/// for the behaviour.
pub fn process(input: &CssInput, options: &CssOptions) -> CssOutput {
    let mut diagnostics = Vec::new();
    let mut blocks: Vec<&CssBlock> = input
        .blocks
        .iter()
        .filter(|block| !block.svg && input.source.get(block.content.range()).is_some())
        .collect();
    blocks.sort_by_key(|block| (block.scope.is_component_level(), block.content.start));

    let values: HashMap<Span, &RefValue> = input
        .refs
        .iter()
        .map(|resolved| (resolved.span, &resolved.value))
        .collect();
    let mut shields = Vec::new();
    let prepared: Vec<Prepared> = blocks
        .iter()
        .map(|block| prepare(input, block, &values, &mut diagnostics, &mut shields))
        .collect();

    let mut sheets = Vec::with_capacity(prepared.len());
    for (index, block) in prepared.iter().enumerate() {
        if block.too_deep {
            sheets.push(None);
            continue;
        }
        let warnings = Arc::new(RwLock::new(Vec::new()));
        let parsed = guarded(|| {
            StyleSheet::parse(
                &block.rewritten.text,
                ParserOptions {
                    filename: index.to_string(),
                    source_index: crate::to_u32(index),
                    error_recovery: true,
                    warnings: Some(Arc::clone(&warnings)),
                    ..ParserOptions::default()
                },
            )
        });
        let Some(parsed) = parsed else {
            diagnostics.push(block.lightning_diagnostic(
                CssCode::CssSyntaxError,
                INTERNAL_ERROR.to_owned(),
                None,
            ));
            sheets.push(None);
            continue;
        };
        if let Ok(warnings) = warnings.read() {
            for warning in warnings.iter().filter(|w| !is_tailwind_at_rule(&w.kind)) {
                diagnostics.push(block.lightning_diagnostic(
                    CssCode::InvalidCssIgnored,
                    warning.kind.to_string(),
                    warning.loc.as_ref(),
                ));
            }
        }
        match parsed {
            Ok(sheet) => sheets.push(Some(sheet)),
            Err(error) => {
                diagnostics.push(block.lightning_diagnostic(
                    CssCode::CssSyntaxError,
                    error.kind.to_string(),
                    error.loc.as_ref(),
                ));
                sheets.push(None);
            }
        }
    }

    let reads = scope_keyframes(&prepared, &mut sheets);
    for set in input.custom_properties_set {
        if !reads.contains(&set.name) {
            let name = &set.name;
            diagnostics.push(
                CssDiagnostic::new(
                    CssCode::CustomPropertyNeverRead,
                    set.span,
                    format!(
                        "`{name}` is set in a `style` prop, but no `var({name})` in this file's CSS reads it"
                    ),
                )
                .with_help(format!(
                    "Read it with `var({name})` in a `<style>` block, or remove it"
                )),
            );
        }
    }

    let (mut css, map) = print(input, options, &prepared, sheets, &mut diagnostics);
    shield::restore(&mut css, &shields);
    // A misused `:global`/`:deep` is already an error; Lightning CSS's warning about the
    // unknown pseudo-class at the same place adds nothing.
    let scope_errors: Vec<Span> = diagnostics
        .iter()
        .filter(|d| d.code == CssCode::InvalidScopeSelector)
        .map(|d| d.span)
        .collect();
    diagnostics.retain(|d| {
        d.code != CssCode::InvalidCssIgnored
            || !scope_errors
                .iter()
                .any(|s| s.start <= d.span.start && d.span.start < s.end)
    });
    diagnostics.sort_by_key(|d| (d.span.start, d.span.end));
    CssOutput {
        css,
        map,
        diagnostics,
        custom_properties_read: reads.into_iter().collect(),
    }
}

/// The message of `LUM3014` when Lightning CSS panicked instead of returning an error.
const INTERNAL_ERROR: &str = "Lightning CSS failed on this CSS with an internal error; the CSS it could not handle is left out";

/// Runs a Lightning CSS call, turning a panic into `None`. Lightning CSS has `unreachable!()`
/// arms that malformed CSS reaches (a keyframe selector `calc(1 - 2)`, TASK-599), and `process`
/// runs on every keystroke in the language server and the dev server: a block that cannot be
/// compiled is a diagnostic there, never a crash. Where panics abort (WebAssembly), this is no
/// guard.
pub(crate) fn guarded<T>(call: impl FnOnce() -> T) -> Option<T> {
    catch_unwind(AssertUnwindSafe(call)).ok()
}

/// Tailwind CSS v4's at-rules (`@slot` is the placeholder in a `@custom-variant` body).
/// Lightning CSS keeps unknown at-rules and prints them as written, so Tailwind's Vite plugin
/// gets them after Lumiose; only the "Unknown at rule" warning is left out. Tailwind matches
/// the names case-sensitively, so `@APPLY` still warns.
const TAILWIND_AT_RULES: &[&str] = &[
    "apply",
    "config",
    "custom-variant",
    "plugin",
    "reference",
    "slot",
    "source",
    "theme",
    "utility",
    "variant",
];

fn is_tailwind_at_rule(error: &ParserError) -> bool {
    matches!(error, ParserError::AtRuleInvalid(name) if TAILWIND_AT_RULES.contains(&name.as_ref()))
}

/// A block after the pre-pass: the text Lightning CSS parses and its way back to the source.
pub(crate) struct Prepared<'a> {
    block: &'a CssBlock,
    /// The original block text.
    content: &'a str,
    rewritten: Rewritten,
    lines: LineIndex,
    /// Nested too deep to parse safely: reported, and left out of the output.
    too_deep: bool,
}

impl Prepared<'_> {
    /// The source offset of a zero-based line and UTF-16 column of the rewritten text.
    pub fn original_offset(&self, line: u32, column: u32) -> usize {
        let offset = self.lines.offset(&self.rewritten.text, line, column);
        self.block.content.start as usize + self.rewritten.original_offset(offset)
    }

    /// A Lightning CSS error or warning as a diagnostic at its source location. The span runs
    /// to the end of the declaration or prelude on that line.
    fn lightning_diagnostic(
        &self,
        code: CssCode,
        message: String,
        location: Option<&ErrorLocation>,
    ) -> CssDiagnostic {
        let content = self.block.content;
        let start = location.map_or(content.start as usize, |loc| {
            self.original_offset(loc.line, loc.column.saturating_sub(1))
        });
        let rest = &self.content[start - content.start as usize..];
        let length = rest.find(['\n', '\r', ';', '{', '}']).unwrap_or(rest.len());
        let mut end = start + rest[..length].trim_end().len();
        if end == start {
            // Point at the offending character (`;`, `{`) rather than nothing.
            end += rest.chars().next().map_or(0, char::len_utf8);
        }
        CssDiagnostic::new(code, Span::from_usize(start, end), message)
    }
}

fn prepare<'a>(
    input: &CssInput<'a>,
    block: &'a CssBlock,
    values: &HashMap<Span, &RefValue>,
    diagnostics: &mut Vec<CssDiagnostic>,
    shields: &mut Vec<Shield>,
) -> Prepared<'a> {
    let base = block.content.start;
    let content = &input.source[block.content.range()];
    let scan = prepass::scan(content);
    if let Some(at) = scan.too_deep {
        let at = base + crate::to_u32(at);
        diagnostics.push(
            CssDiagnostic::new(
                CssCode::CssSyntaxError,
                Span::new(at, at + 1),
                format!(
                    "blocks are nested deeper than {} levels, or parentheses deeper than {}",
                    prepass::MAX_BLOCKS,
                    prepass::MAX_PARENS
                ),
            )
            .with_help("Flatten the nesting; the block is left out of the CSS"),
        );
        let rewritten = Rewritten::apply(content, Vec::new());
        let lines = LineIndex::new(&rewritten.text, Newlines::Css);
        return Prepared {
            block,
            content,
            rewritten,
            lines,
            too_deep: true,
        };
    }
    let mut edits = Vec::new();
    let mut substitutions = Vec::with_capacity(scan.refs.len());
    for site in &scan.refs {
        if site.hyphenated.is_some() {
            diagnostics.push(hyphenated_ref(content, site).offset(base));
            substitutions.push(Substitution {
                range: site.range.clone(),
                value: None,
            });
            continue;
        }
        let base = base as usize;
        let span = Span::from_usize(base + site.range.start, base + site.range.end);
        let mut value = values.get(&span).copied();
        if let Some(RefValue::String(text)) = value
            && let Some(problem) = unsafe_value(text)
        {
            // Not substituted: it would end the declaration, the rule or the `<style>`.
            let name = &content[site.range.clone()];
            diagnostics.push(
                CssDiagnostic::new(
                    CssCode::UnsafeStyleRef,
                    span,
                    format!("`{name}` is {text:?}, which {problem}"),
                )
                .with_help(
                    "A constant is inserted as CSS text inside one value: it cannot contain `{`, \
                     `}`, `;` or `<` outside a string, a comment or an unterminated string. \
                     Keep the constant to one value.",
                ),
            );
            value = None;
        }
        if let Some(value) = value {
            edits.push(Edit::replace(site.range.clone(), value_text(value)));
        }
        substitutions.push(Substitution {
            range: site.range.clone(),
            value,
        });
    }
    let checked = crate::values::check(content, &scan.declarations, &substitutions);
    diagnostics.extend(
        checked
            .diagnostics
            .into_iter()
            .chain(crate::properties::check(
                content,
                &scan.declarations,
                &scan.unclosed,
            ))
            .map(|d| d.offset(base)),
    );
    let clamps = clamp::guard(content, &scan.declarations, &edits);
    edits.extend(clamps);
    // A placeholder must not appear in anything that reaches the output: the file's own text
    // or a substituted constant.
    let taken = |candidate: &str| {
        input.source.contains(candidate)
            || values
                .values()
                .any(|value| matches!(value, RefValue::String(text) if text.contains(candidate)))
    };
    edits.extend(shield::guard(content, &checked.panicking, taken, shields));

    let marker = block
        .scope
        .token()
        .map(|token| input.scope_style.selector(token));
    let label = match &block.scope {
        Scope::Component { name, .. } => format!("component `{name}`"),
        Scope::Subtree { name, element, .. } => {
            format!("the `<{element}>` subtree of component `{name}`")
        }
        Scope::File { .. } | Scope::Global { .. } => "this file".to_owned(),
    };
    let scope = ScopeContext {
        marker: marker.as_deref(),
        inventory: block
            .scope
            .token()
            .and_then(|token| input.inventories.iter().find(|inv| inv.token == token)),
        scope_label: &label,
    };
    let mut rewrite = Rewrite::default();
    for prelude in &scan.preludes {
        selector::rewrite_prelude(content, prelude, &scope, &mut rewrite);
    }
    edits.extend(rewrite.edits);
    diagnostics.extend(rewrite.diagnostics.into_iter().map(|d| d.offset(base)));

    let rewritten = Rewritten::apply(content, edits);
    let lines = LineIndex::new(&rewritten.text, Newlines::Css);
    Prepared {
        block,
        content,
        rewritten,
        lines,
        too_deep: false,
    }
}

/// `$brand-primary`: `LUM3009`, with a fix when every part is an identifier.
fn hyphenated_ref(content: &str, site: &RefSite) -> CssDiagnostic {
    let range = site
        .hyphenated
        .clone()
        .expect("only called for hyphenated refs");
    let text = &content[range.clone()];
    let parts: Vec<&str> = text[1..].split(['-', '.']).collect();
    let span = Span::from_usize(range.start, range.end);
    let diagnostic = CssDiagnostic::new(
        CssCode::HyphenatedStyleRef,
        span,
        format!("`{text}` is not a valid reference: JavaScript identifiers cannot contain `-`"),
    );
    let identifiers = parts.iter().all(|part| {
        part.chars()
            .next()
            .is_some_and(|ch| ch == '_' || ch.is_alphabetic())
    });
    if !identifiers {
        let (name, rest) = text.split_once('-').expect("hyphenated refs contain `-`");
        return diagnostic.with_help(format!(
            "If you meant a subtraction, put spaces around `-`: `calc({name} - {rest})`"
        ));
    }
    let dotted = format!("${}", parts.join("."));
    let camel: String = parts
        .iter()
        .enumerate()
        .map(|(i, part)| {
            let mut chars = part.chars();
            match chars.next() {
                Some(first) if i > 0 => first.to_uppercase().chain(chars).collect(),
                _ => (*part).to_owned(),
            }
        })
        .collect();
    diagnostic
        .with_help(format!(
            "Use `{dotted}` for a member of an `as const` object, or a camelCase constant such as `${camel}`"
        ))
        .with_fix(Fix {
            message: format!("Replace with `{dotted}`"),
            edits: vec![TextEdit { span, text: dotted }],
        })
}

/// Strings are inserted raw; numbers in plain decimal notation (`8`, `0.5`, never `1e21`).
/// Why a constant's text cannot be inserted into a declaration value: it could end the
/// declaration, the rule or the `<style>` element, or swallow the CSS after it. `<` is refused
/// even in strings, since an HTML parser ends `<style>` at `</style` wherever it is.
fn unsafe_value(text: &str) -> Option<&'static str> {
    // Reject `<` everywhere (including after `\`) since HTML `<style>` raw-text parsing ignores
    // CSS escapes and ends on `</style` anywhere in the block.
    if text.contains('<') {
        return Some("contains `<`");
    }
    let bytes = text.as_bytes();
    let mut quote: Option<u8> = None;
    let mut in_url = false;
    let mut i = 0;
    while i < bytes.len() {
        let b = bytes[i];
        if let Some(q) = quote {
            match b {
                b'\\' => {
                    i += 1;
                    if i >= bytes.len() {
                        return Some("ends with an escape");
                    }
                    // CSS Syntax §4.3.4: backslash + newline (including CRLF) is a line continuation
                    // inside a string.
                    if bytes[i] == b'\r' && bytes.get(i + 1) == Some(&b'\n') {
                        i += 2;
                    } else {
                        i += text[i..].chars().next().map_or(1, char::len_utf8);
                    }
                }
                // CSS Syntax §4.3.4: an unescaped newline immediately terminates the string as
                // `<bad-string-token>`, so any following `}` or `;` would leave the declaration.
                b'\n' | b'\r' | 0x0c => return Some("has an unescaped newline in a string"),
                b if b == q => {
                    quote = None;
                    i += 1;
                }
                _ => i += 1,
            }
        } else if in_url {
            match b {
                b'\\' => {
                    i += 1;
                    if i >= bytes.len() {
                        return Some("ends with an escape");
                    }
                    if matches!(bytes[i], b'\n' | b'\r' | 0x0c) {
                        return Some("contains an invalid escape");
                    }
                    i += text[i..].chars().next().map_or(1, char::len_utf8);
                }
                // CSS Syntax §4.3.6: quotes, `(` or newlines inside an unquoted `url(...)` produce
                // `<bad-url-token>` ending at `)`, not a string.
                b'"' | b'\'' | b'(' | b'\n' | b'\r' | 0x0c => {
                    return Some("contains an invalid character in `url()`");
                }
                b')' => {
                    in_url = false;
                    i += 1;
                }
                _ => i += 1,
            }
        } else {
            match b {
                b'"' | b'\'' => {
                    quote = Some(b);
                    i += 1;
                }
                b'{' | b'}' | b';' => return Some("contains `{`, `}` or `;` outside a string"),
                b'/' if bytes.get(i + 1) == Some(&b'*') => return Some("contains a comment"),
                b if b.is_ascii_alphabetic()
                    || matches!(b, b'_' | b'-' | b'\\')
                    || !b.is_ascii() =>
                {
                    let (decoded, end) = match consume_css_ident(text, i) {
                        Ok(res) => res,
                        Err(reason) => return Some(reason),
                    };
                    if bytes.get(end) == Some(&b'(') && decoded.eq_ignore_ascii_case("url") {
                        let mut j = end + 1;
                        while j < bytes.len()
                            && matches!(bytes[j], b' ' | b'\t' | b'\n' | b'\r' | 0x0c)
                        {
                            j += 1;
                        }
                        if !matches!(bytes.get(j), Some(b'"' | b'\'')) {
                            in_url = true;
                        }
                        i = j;
                    } else {
                        i = end;
                    }
                }
                _ => i += 1,
            }
        }
    }
    if quote.is_some() {
        return Some("has an unterminated string");
    }
    if in_url {
        return Some("has an unterminated `url()`");
    }
    None
}

/// Consumes a CSS identifier (decoding CSS escapes, including hex escapes) starting at `start`.
/// Rejects `<` (which could end `<style>`), trailing `\`, and `\` followed by a newline.
fn consume_css_ident(text: &str, start: usize) -> Result<(String, usize), &'static str> {
    let bytes = text.as_bytes();
    let mut out = String::new();
    let mut i = start;
    while i < bytes.len() {
        let b = bytes[i];
        if b == b'<' {
            return Err("contains `<`");
        }
        if b == b'\\' {
            i += 1;
            if i >= bytes.len() {
                return Err("ends with an escape");
            }
            if matches!(bytes[i], b'\n' | b'\r' | 0x0c) {
                return Err("contains an invalid escape");
            }
            let hex_len = bytes[i..]
                .iter()
                .take(6)
                .take_while(|c| c.is_ascii_hexdigit())
                .count();
            if hex_len > 0 {
                let code = u32::from_str_radix(&text[i..i + hex_len], 16).unwrap_or(0);
                let ch = char::from_u32(code).unwrap_or('\u{fffd}');
                out.push(ch);
                i += hex_len;
                if bytes.get(i) == Some(&b'\r') && bytes.get(i + 1) == Some(&b'\n') {
                    i += 2;
                } else if bytes
                    .get(i)
                    .is_some_and(|c| matches!(c, b' ' | b'\t' | b'\n' | b'\r' | 0x0c))
                {
                    i += 1;
                }
            } else {
                let ch = text[i..].chars().next().unwrap();
                if ch == '<' {
                    return Err("contains `<`");
                }
                out.push(ch);
                i += ch.len_utf8();
            }
        } else if b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-') {
            out.push(char::from(b));
            i += 1;
        } else if !b.is_ascii() {
            let ch = text[i..].chars().next().unwrap();
            out.push(ch);
            i += ch.len_utf8();
        } else {
            break;
        }
    }
    Ok((out, i))
}

pub(crate) fn value_text(value: &RefValue) -> String {
    match value {
        RefValue::String(text) => text.clone(),
        RefValue::Number(number) if *number == 0.0 => "0".to_owned(),
        RefValue::Number(number) => number.to_string(),
    }
}

/// Renames `@keyframes` of scoped blocks and the `animation` references that resolve to them,
/// then returns the custom properties read anywhere in the file.
fn scope_keyframes(prepared: &[Prepared], sheets: &mut [Option<StyleSheet>]) -> BTreeSet<String> {
    // Keyframes per scope token: `name → name-<token>`.
    let mut defined: HashMap<&str, HashMap<String, String>> = HashMap::new();
    let mut file_tokens = Vec::new();
    for (block, sheet) in prepared.iter().zip(sheets.iter_mut()) {
        let (Some(token), Some(sheet)) = (block.block.scope.token(), sheet) else {
            continue;
        };
        if matches!(block.block.scope, Scope::File { .. }) && !file_tokens.contains(&token) {
            file_tokens.push(token);
        }
        let names = defined.entry(token).or_default();
        for name in ast::keyframes_names(sheet) {
            let renamed = format!("{name}-{token}");
            names.insert(name, renamed);
        }
    }
    // A block sees its own keyframes first, then those of its enclosing subtrees (innermost
    // first), then the file's.
    let file_names: HashMap<String, String> = file_tokens
        .iter()
        .filter_map(|token| defined.get(token))
        .flatten()
        .map(|(name, renamed)| (name.clone(), renamed.clone()))
        .collect();
    let visible: Vec<HashMap<String, String>> = prepared
        .iter()
        .map(|block| {
            let mut references = file_names.clone();
            let scope = &block.block.scope;
            let tokens = scope.enclosing().iter().map(String::as_str);
            for token in tokens.chain(scope.token()) {
                if let Some(names) = defined.get(token) {
                    references.extend(names.iter().map(|(n, r)| (n.clone(), r.clone())));
                }
            }
            references
        })
        .collect();

    let empty = HashMap::new();
    let mut reads = BTreeSet::new();
    for ((block, sheet), references) in prepared.iter().zip(sheets.iter_mut()).zip(&visible) {
        let Some(sheet) = sheet else {
            continue;
        };
        let renames = block.block.scope.token().map(|token| Renames {
            definitions: defined.get(token).unwrap_or(&empty),
            references,
        });
        ast::rewrite(sheet, renames, &mut reads);
    }
    reads
}

/// Merges the blocks in order, minifies for the targets and prints, with a composed map.
fn print(
    input: &CssInput,
    options: &CssOptions,
    prepared: &[Prepared],
    sheets: Vec<Option<StyleSheet>>,
    diagnostics: &mut Vec<CssDiagnostic>,
) -> (String, Option<String>) {
    let mut rules = Vec::new();
    for sheet in sheets.into_iter().flatten() {
        rules.extend(sheet.rules.0);
    }
    if rules.is_empty() {
        return (String::new(), None);
    }
    let sources = (0..prepared.len()).map(|index| index.to_string()).collect();
    let mut sheet = StyleSheet::new(sources, CssRuleList(rules), ParserOptions::default());
    let location_diagnostic = |code, message: String, location: Option<&ErrorLocation>| {
        let block = location
            .and_then(|loc| loc.filename.parse::<usize>().ok())
            .and_then(|index| prepared.get(index));
        match block {
            Some(block) => block.lightning_diagnostic(code, message, location),
            None => CssDiagnostic::new(code, Span::default(), message),
        }
    };
    let mut printed_map = options.source_map.then(|| SourceMap::new(""));
    let printed = guarded(|| {
        let minified = sheet.minify(MinifyOptions {
            targets: options.targets,
            ..MinifyOptions::default()
        });
        let printed = sheet.to_css(PrinterOptions {
            minify: options.minify,
            source_map: printed_map.as_mut(),
            targets: options.targets,
            ..PrinterOptions::default()
        });
        (minified, printed)
    });
    let Some((minified, printed)) = printed else {
        diagnostics.push(location_diagnostic(
            CssCode::CssSyntaxError,
            INTERNAL_ERROR.to_owned(),
            None,
        ));
        return (String::new(), None);
    };
    if let Err(error) = minified {
        diagnostics.push(location_diagnostic(
            CssCode::CssSyntaxError,
            error.kind.to_string(),
            error.loc.as_ref(),
        ));
    }
    match printed {
        Ok(result) => {
            let map = printed_map
                .map(|map| sourcemap::compose(&map, prepared, input.filename, input.source));
            (result.code, map)
        }
        Err(error) => {
            diagnostics.push(location_diagnostic(
                CssCode::CssSyntaxError,
                error.kind.to_string(),
                error.loc.as_ref(),
            ));
            (String::new(), None)
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn files_without_extracted_css_produce_nothing() {
        let source = "<svg><style>.a { fill: $x }</style></svg>";
        let blocks = [CssBlock {
            content: Span::new(12, 27),
            scope: Scope::File { token: "t".into() },
            svg: true,
        }];
        let options = CssOptions {
            source_map: true,
            ..CssOptions::default()
        };
        for blocks in [&blocks[..], &[]] {
            let output = process(
                &CssInput {
                    filename: "a.stsx",
                    source,
                    blocks,
                    ..CssInput::default()
                },
                &options,
            );
            assert_eq!(output, CssOutput::default());
        }
    }

    /// A block per `(css, scope)`, laid out one after another in the source.
    fn run(blocks: &[(&str, Scope)], inventories: &[crate::ElementInventory]) -> CssOutput {
        let mut source = String::new();
        let mut spans = Vec::new();
        for (css, scope) in blocks {
            source.push_str("<style>");
            let start = source.len();
            source.push_str(css);
            spans.push(CssBlock {
                content: Span::from_usize(start, source.len()),
                scope: scope.clone(),
                svg: false,
            });
            source.push_str("</style>\n");
        }
        process(
            &CssInput {
                filename: "a.stsx",
                source: &source,
                blocks: &spans,
                inventories,
                ..CssInput::default()
            },
            &CssOptions {
                minify: true,
                ..CssOptions::default()
            },
        )
    }

    fn subtree(token: &str, outer: &[&str], element: &str) -> Scope {
        Scope::Subtree {
            name: "Tree".into(),
            token: token.into(),
            outer: outer.iter().map(|t| (*t).to_owned()).collect(),
            element: element.into(),
        }
    }

    #[test]
    fn subtrees_see_the_keyframes_of_enclosing_subtrees() {
        let root = Scope::Component {
            name: "Tree".into(),
            token: "r".into(),
        };
        let output = run(
            &[
                ("@keyframes spin {} @keyframes fade {}", root),
                (
                    "@keyframes fade {} .b { animation: spin 1s, fade 1s }",
                    subtree("b", &["r"], "section"),
                ),
                (
                    ".c { animation: spin 1s, fade 1s, pulse 1s }",
                    subtree("c", &["r", "b"], "p"),
                ),
                (".d { animation: fade 1s }", subtree("d", &["r"], "aside")),
            ],
            &[],
        );
        let css = output.css;
        // Own > innermost enclosing > outer; unknown names stay global; siblings are separate.
        assert!(
            css.contains(".b[data-lum-b]{animation:1s spin-r,1s fade-b}"),
            "{css}"
        );
        assert!(
            css.contains(".c[data-lum-c]{animation:1s spin-r,1s fade-b,1s pulse}"),
            "{css}"
        );
        assert!(css.contains(".d[data-lum-d]{animation:1s fade-r}"), "{css}");
    }

    #[test]
    fn unused_selectors_name_the_subtree() {
        let inventory = crate::ElementInventory {
            token: "c".into(),
            tags: ["p".to_owned()].into(),
            ..crate::ElementInventory::default()
        };
        let output = run(
            &[(".missing { color: red }", subtree("c", &["r"], "p"))],
            &[inventory],
        );
        let messages: Vec<&str> = output
            .diagnostics
            .iter()
            .map(|d| d.message.as_str())
            .collect();
        assert_eq!(
            messages,
            ["`.missing` matches no element in the `<p>` subtree of component `Tree`"]
        );
    }

    #[test]
    fn numbers_print_in_decimal_notation() {
        let text = |n| value_text(&RefValue::Number(n));
        assert_eq!(text(8.0), "8");
        assert_eq!(text(-0.0), "0");
        assert_eq!(text(0.5), "0.5");
        assert_eq!(text(1e21), "1000000000000000000000");
    }
}
