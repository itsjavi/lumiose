//! A minimal DOM for html5ever's tree builder: elements, text and template contents (comments,
//! doctypes and processing instructions are kept as inert nodes and never emitted).

use std::borrow::Cow;
use std::cell::{Cell, RefCell};
use std::rc::{Rc, Weak};

use html5ever::interface::{ElementFlags, NodeOrText, QuirksMode, TreeSink};
use html5ever::tendril::StrTendril;
use html5ever::{Attribute, ExpandedName, QualName};

pub(crate) type Handle = Rc<Node>;

pub(crate) struct Node {
    pub(crate) data: Data,
    parent: Cell<Option<Weak<Node>>>,
    depth: Cell<usize>,
    pub(crate) children: RefCell<Vec<Handle>>,
}

pub(crate) enum Data {
    Document,
    Element {
        name: QualName,
        attrs: RefCell<Vec<Attribute>>,
        /// The contents of a `<template>`, a document-like fragment.
        template: Option<Handle>,
        mathml_annotation_xml_integration_point: bool,
    },
    Text(RefCell<StrTendril>),
    /// Comments, doctypes and processing instructions.
    Inert,
}

impl Node {
    pub(crate) fn new(data: Data) -> Handle {
        Rc::new(Self {
            data,
            parent: Cell::new(None),
            depth: Cell::new(0),
            children: RefCell::new(Vec::new()),
        })
    }

    /// The local name of an element in the HTML namespace.
    pub(crate) fn html_name(&self) -> Option<&str> {
        match &self.data {
            Data::Element { name, .. } if name.ns == html5ever::ns!(html) => Some(&name.local),
            _ => None,
        }
    }

    pub(crate) fn attribute(&self, local: &str) -> Option<String> {
        let Data::Element { attrs, .. } = &self.data else {
            return None;
        };
        attrs
            .borrow()
            .iter()
            .find(|a| a.name.ns.is_empty() && &*a.name.local == local)
            .map(|a| a.value.to_string())
    }

    pub(crate) fn set_attribute(&self, local: &str, value: &str) {
        if let Data::Element { attrs, .. } = &self.data {
            attrs.borrow_mut().push(Attribute {
                name: QualName::new(None, html5ever::ns!(), local.into()),
                value: value.into(),
            });
        }
    }

    /// The concatenated text of the node's descendants.
    pub(crate) fn text_content(&self, out: &mut String) {
        let mut stack: Vec<Handle> = self.children.borrow().iter().rev().cloned().collect();
        while let Some(node) = stack.pop() {
            match &node.data {
                Data::Text(text) => out.push_str(&text.borrow()),
                Data::Element { .. } => stack.extend(node.children.borrow().iter().rev().cloned()),
                _ => {}
            }
        }
    }
}

// Dropping a deep tree recursively could overflow the stack: the children of nodes that are
// dropped with this one (no other owner) are moved to a list first. Nodes still owned elsewhere
// (the content returned by a parse) keep theirs.
impl Drop for Node {
    fn drop(&mut self) {
        let mut nodes = std::mem::take(&mut *self.children.borrow_mut());
        take_template_contents(&self.data, &mut nodes);
        while let Some(node) = nodes.pop() {
            if Rc::strong_count(&node) == 1 {
                nodes.extend(std::mem::take(&mut *node.children.borrow_mut()));
                take_template_contents(&node.data, &mut nodes);
            }
        }
    }
}

/// Moves the children of a template's contents that are dropped with it to `nodes`.
fn take_template_contents(data: &Data, nodes: &mut Vec<Handle>) {
    if let Data::Element {
        template: Some(contents),
        ..
    } = data
        && Rc::strong_count(contents) == 1
    {
        nodes.extend(std::mem::take(&mut *contents.children.borrow_mut()));
    }
}

/// Whether any element in `nodes` (including inside `<template>` contents) is a `<script>`.
pub(crate) fn contains_script(nodes: &[Handle]) -> bool {
    let mut stack: Vec<Handle> = nodes.to_vec();
    while let Some(node) = stack.pop() {
        if let Data::Element { name, template, .. } = &node.data {
            if &*name.local == "script" {
                return true;
            }
            if let Some(contents) = template {
                stack.extend(contents.children.borrow().iter().cloned());
            }
            stack.extend(node.children.borrow().iter().cloned());
        }
    }
    false
}

/// The tree builder's sink; `finish` returns `(document, too_deep)`.
pub(crate) struct Sink {
    document: Handle,
    max_depth: usize,
    too_deep: Cell<bool>,
    elements_appended: Cell<usize>,
}

impl Sink {
    pub(crate) fn new(max_depth: usize) -> Self {
        Self {
            document: Node::new(Data::Document),
            max_depth,
            too_deep: Cell::new(false),
            elements_appended: Cell::new(0),
        }
    }

    pub(crate) fn too_deep(&self) -> bool {
        self.too_deep.get()
    }

    pub(crate) fn elements_appended(&self) -> usize {
        self.elements_appended.get()
    }

    /// Assigns `root_depth` to `root` and updates any existing descendants (including `<template>`
    /// contents) iteratively, setting `self.too_deep` if any element exceeds `self.max_depth`.
    fn assign_depth(&self, root: &Handle, root_depth: usize) -> bool {
        if matches!(root.data, Data::Element { .. }) && root_depth > self.max_depth {
            self.too_deep.set(true);
            return false;
        }
        root.depth.set(root_depth);
        let template_contents = match &root.data {
            Data::Element {
                template: Some(contents),
                ..
            } => {
                contents.depth.set(root_depth);
                Some(contents.clone())
            }
            _ => None,
        };
        let has_children = !root.children.borrow().is_empty()
            || template_contents
                .as_ref()
                .is_some_and(|c| !c.children.borrow().is_empty());
        if !has_children {
            return true;
        }
        let mut stack: Vec<(Handle, usize)> = Vec::new();
        if let Some(contents) = template_contents {
            for child in contents.children.borrow().iter() {
                let next = root_depth + usize::from(matches!(child.data, Data::Element { .. }));
                stack.push((child.clone(), next));
            }
        }
        for child in root.children.borrow().iter() {
            let next = root_depth + usize::from(matches!(child.data, Data::Element { .. }));
            stack.push((child.clone(), next));
        }
        while let Some((node, depth)) = stack.pop() {
            if matches!(node.data, Data::Element { .. }) && depth > self.max_depth {
                self.too_deep.set(true);
                return false;
            }
            node.depth.set(depth);
            if let Data::Element {
                template: Some(contents),
                ..
            } = &node.data
            {
                contents.depth.set(depth);
                for child in contents.children.borrow().iter() {
                    let next = depth + usize::from(matches!(child.data, Data::Element { .. }));
                    stack.push((child.clone(), next));
                }
            }
            for child in node.children.borrow().iter() {
                let next = depth + usize::from(matches!(child.data, Data::Element { .. }));
                stack.push((child.clone(), next));
            }
        }
        true
    }
}

fn append(parent: &Handle, child: Handle) {
    let previous = child.parent.replace(Some(Rc::downgrade(parent)));
    debug_assert!(previous.is_none(), "a node with a parent is appended");
    parent.children.borrow_mut().push(child);
}

/// Merges `text` into `node` when it is a text node.
fn append_to_text(node: &Handle, text: &str) -> bool {
    if let Data::Text(contents) = &node.data {
        contents.borrow_mut().push_slice(text);
        true
    } else {
        false
    }
}

fn parent_and_index(target: &Handle) -> Option<(Handle, usize)> {
    let weak = target.parent.take()?;
    let parent = weak.upgrade()?;
    target.parent.set(Some(weak));
    let index = parent
        .children
        .borrow()
        .iter()
        .position(|child| Rc::ptr_eq(child, target))?;
    Some((parent, index))
}

fn remove_from_parent(target: &Handle) {
    if let Some((parent, index)) = parent_and_index(target) {
        parent.children.borrow_mut().remove(index);
        target.parent.set(None);
    }
}

impl TreeSink for Sink {
    type Handle = Handle;
    type Output = (Handle, bool);
    type ElemName<'a> = ExpandedName<'a>;

    fn finish(self) -> (Handle, bool) {
        (self.document, self.too_deep.get())
    }

    // Authored files are parsed like a browser does; errors are not reported.
    fn parse_error(&self, _message: Cow<'static, str>) {}

    fn get_document(&self) -> Handle {
        self.document.clone()
    }

    fn elem_name<'a>(&'a self, target: &'a Handle) -> ExpandedName<'a> {
        match &target.data {
            Data::Element { name, .. } => name.expanded(),
            _ => unreachable!("the tree builder asks only elements for their name"),
        }
    }

    fn create_element(&self, name: QualName, attrs: Vec<Attribute>, flags: ElementFlags) -> Handle {
        Node::new(Data::Element {
            name,
            attrs: RefCell::new(attrs),
            template: flags.template.then(|| Node::new(Data::Document)),
            mathml_annotation_xml_integration_point: flags.mathml_annotation_xml_integration_point,
        })
    }

    fn create_comment(&self, _text: StrTendril) -> Handle {
        Node::new(Data::Inert)
    }

    fn create_pi(&self, _target: StrTendril, _data: StrTendril) -> Handle {
        Node::new(Data::Inert)
    }

    fn append(&self, parent: &Handle, child: NodeOrText<Handle>) {
        if self.too_deep.get() {
            return;
        }
        match child {
            NodeOrText::AppendText(text) => {
                let last = parent.children.borrow().last().cloned();
                if last.is_none_or(|last| !append_to_text(&last, &text)) {
                    append(parent, Node::new(Data::Text(RefCell::new(text))));
                }
            }
            NodeOrText::AppendNode(node) => {
                let is_element = matches!(node.data, Data::Element { .. });
                let child_depth = parent.depth.get() + usize::from(is_element);
                if is_element {
                    self.elements_appended.set(self.elements_appended.get() + 1);
                }
                if !self.assign_depth(&node, child_depth) {
                    return;
                }
                append(parent, node);
            }
        }
    }

    fn append_based_on_parent_node(
        &self,
        element: &Handle,
        prev_element: &Handle,
        child: NodeOrText<Handle>,
    ) {
        if parent_and_index(element).is_some() {
            self.append_before_sibling(element, child);
        } else {
            self.append(prev_element, child);
        }
    }

    fn append_doctype_to_document(&self, _: StrTendril, _: StrTendril, _: StrTendril) {}

    fn get_template_contents(&self, target: &Handle) -> Handle {
        match &target.data {
            Data::Element {
                template: Some(contents),
                ..
            } => contents.clone(),
            _ => unreachable!("only templates have contents"),
        }
    }

    fn same_node(&self, x: &Handle, y: &Handle) -> bool {
        Rc::ptr_eq(x, y)
    }

    fn set_quirks_mode(&self, _mode: QuirksMode) {}

    fn append_before_sibling(&self, sibling: &Handle, child: NodeOrText<Handle>) {
        if self.too_deep.get() {
            return;
        }
        let Some((parent, index)) = parent_and_index(sibling) else {
            return;
        };
        let child = match child {
            NodeOrText::AppendText(text) => {
                let previous = index
                    .checked_sub(1)
                    .map(|i| parent.children.borrow()[i].clone());
                if previous.is_some_and(|previous| append_to_text(&previous, &text)) {
                    return;
                }
                Node::new(Data::Text(RefCell::new(text)))
            }
            NodeOrText::AppendNode(node) => {
                let is_element = matches!(node.data, Data::Element { .. });
                let child_depth = parent.depth.get() + usize::from(is_element);
                if is_element {
                    self.elements_appended.set(self.elements_appended.get() + 1);
                }
                remove_from_parent(&node);
                if !self.assign_depth(&node, child_depth) {
                    return;
                }
                node
            }
        };
        child.parent.set(Some(Rc::downgrade(&parent)));
        parent.children.borrow_mut().insert(index, child);
    }

    fn add_attrs_if_missing(&self, target: &Handle, attrs: Vec<Attribute>) {
        if let Data::Element {
            attrs: existing, ..
        } = &target.data
        {
            let mut existing = existing.borrow_mut();
            for attr in attrs {
                if !existing.iter().any(|e| e.name == attr.name) {
                    existing.push(attr);
                }
            }
        }
    }

    fn remove_from_parent(&self, target: &Handle) {
        remove_from_parent(target);
    }

    fn reparent_children(&self, node: &Handle, new_parent: &Handle) {
        if self.too_deep.get() {
            return;
        }
        let children = std::mem::take(&mut *node.children.borrow_mut());
        let parent_link = new_parent.parent.take();
        let check_depth = parent_link.is_some() || matches!(new_parent.data, Data::Document);
        new_parent.parent.set(parent_link);
        let base_depth = new_parent.depth.get();
        for child in &children {
            if check_depth {
                let child_depth =
                    base_depth + usize::from(matches!(child.data, Data::Element { .. }));
                if !self.assign_depth(child, child_depth) {
                    return;
                }
            }
            child.parent.set(Some(Rc::downgrade(new_parent)));
        }
        new_parent.children.borrow_mut().extend(children);
    }

    fn is_mathml_annotation_xml_integration_point(&self, target: &Handle) -> bool {
        matches!(
            target.data,
            Data::Element {
                mathml_annotation_xml_integration_point: true,
                ..
            }
        )
    }
}
