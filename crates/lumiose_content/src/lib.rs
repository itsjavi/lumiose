//! `.md` and `.html` imports as Lumiose components (decision-22, TASK-69).
//!
//! [`markdown`] and [`html`] turn a file into the `.stsx` source of a module whose default export
//! renders the file's content statically; the host compiles that source with `lumiose_compiler`
//! (as `<file>.stsx`), so the component is a static template on the client and static parts on
//! the server, and its styles go through the regular style pipeline.
//!
//! # Markdown
//!
//! CommonMark plus the GFM extensions (tables, strikethrough, task lists, autolinks, footnotes),
//! rendered by comrak. Raw HTML is kept (the file is the project's own) and goes through the HTML
//! pipeline below. Headings get GitHub-style ids (`## Hello, World!` → `id="hello-world"`, then
//! `-1`, `-2` for repeats) unless they have one. The module exports them as `headings`
//! (`{ depth, text, id }`, document order; headings whose text has no slug are left out). A leading `---` YAML block is the frontmatter:
//! returned raw in [`Component::frontmatter`] (the host parses it) and re-exported by the module
//! from `./<name>?lumiose-frontmatter`. A `<script>` element in the raw HTML is an error,
//! [`SCRIPT_IN_MARKDOWN`] (decision-22): only `.html` imports run scripts. It is left out of the
//! markup.
//!
//! # HTML
//!
//! Parsed with html5ever, the way a browser does. A full document (a doctype, or an `<html>`,
//! `<head>` or `<body>` tag) contributes its `<body>` content, plus the `<style>` and `<script>`
//! elements of its `<head>`; anything else is a fragment, used as it is.
//!
//! - Top-level `<style>` elements become file-level style blocks: scoped to the file's content
//!   (`<style global>` is not scoped). A `<style>` nested in an element scopes to that element's
//!   subtree, as in `.stsx`. `<style>` inside `<svg>` or `<template>` is left as it is.
//! - JavaScript `<script>` elements (no `type`, `module` or a JavaScript MIME type) are removed
//!   from the markup and returned in [`Component::scripts`], in document order. The component
//!   then calls the client script (`?client`, decision-71) `./<name>?lumiose-script?client`, a
//!   module the host makes import the scripts, so the pages that render it load them as a module
//!   script, without the island runtime. Other scripts (JSON-LD, import maps) stay in the markup.
//! - A `<template>`'s content (a web component's shadow DOM) is kept verbatim, as are the raw
//!   text elements (`<noscript>`, `<xmp>`, `<iframe>`…).
//! - Comments and the doctype are dropped. Attributes JSX cannot write (`@click`) are passed
//!   through a spread object.
//! - Relative asset URLs (`<img src="./photo.jpg">`, `srcset`, `<a href="./report.pdf">`) become
//!   `?url` imports of the files, which the host bundles; in Markdown too.

mod assets;
mod dom;
mod emit;
mod limits;
mod markdown;

use html5ever::tendril::{StrTendril, TendrilSink};
use html5ever::tree_builder::TreeBuilderOpts;
use html5ever::{ParseOpts, QualName, local_name, ns};

use crate::dom::{Data, Handle, Sink};

/// Chunk size fed to html5ever so deeply nested inputs abort quickly without parsing the whole
/// file. At 2 KiB, at most ~680 tags are processed before the depth limit check runs.
const CHUNK_BYTES: usize = 2048;

/// The module of a content file.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Component {
    /// The `.stsx` source of the module.
    pub source: String,
    /// The raw YAML of a Markdown file's frontmatter (without its `---` lines).
    pub frontmatter: Option<String>,
    /// The client scripts, in document order.
    pub scripts: Vec<Script>,
    /// Errors in the file; the host fails the import with them.
    pub diagnostics: Vec<Diagnostic>,
}

/// The diagnostic code of a `<script>` in a Markdown file (registered in `lumiose_compiler`).
pub const SCRIPT_IN_MARKDOWN: &str = "LUM1008";

/// The diagnostic code of a file nested too deeply to parse (registered in `lumiose_compiler`).
pub const NESTED_TOO_DEEP: &str = "LUM1009";

/// An error in a content file. Its code is registered in `lumiose_compiler`'s diagnostics registry.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct Diagnostic {
    /// A registered code, such as `LUM1008`.
    pub code: &'static str,
    pub message: String,
    /// Byte offsets in the file's source.
    pub span: std::ops::Range<usize>,
    pub help: Option<String>,
}

/// A client script of the file.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum Script {
    /// `<script src="…">`: the URL as written, resolved against the file.
    Src(String),
    /// An inline script's code.
    Inline(String),
}

/// The component module of a Markdown file named `name` (`post.md`).
pub fn markdown(source: &str, name: &str) -> Component {
    let (frontmatter, body) = markdown::split_frontmatter(source);
    // `body` is the end of `source`.
    let body_start = source.len() - body.len();
    if let Some(offset) = limits::quotes_too_deep(body) {
        return too_deep(source, name, true, frontmatter, body_start + offset);
    }
    let (html, mut scripts) = markdown::to_html(body);
    let Ok(nodes) = fragment(&html, false) else {
        return too_deep(source, name, true, frontmatter, body_start);
    };
    if scripts.is_empty() && dom::contains_script(&nodes) {
        scripts.push(0);
    }
    let headings = markdown::heading_ids(&nodes);
    let mut component = emit::module(emit::Input {
        nodes,
        name,
        markdown: Some(headings),
        frontmatter: frontmatter.map(str::to_owned),
    });
    component.diagnostics = scripts
        .into_iter()
        .map(|offset| {
            let start = (body_start + offset).min(source.len());
            let end = char_boundary_end(source, start, "<script".len());
            Diagnostic {
                code: SCRIPT_IN_MARKDOWN,
                message: "`<script>` is not supported in Markdown".to_owned(),
                span: start..end,
                help: Some(
                    "Markdown is content only. Move the script to an `.html` file and import that \
                     instead, or render this content from a component that loads the script \
                     (an island or a `.stsx` module)."
                        .to_owned(),
                ),
            }
        })
        .collect();
    component
}

/// The component module of an HTML file named `name` (`card.html`).
pub fn html(source: &str, name: &str) -> Component {
    let nodes = if is_document(source) {
        document(source)
    } else {
        fragment(source, true)
    };
    let nodes = match nodes {
        Ok(nodes) => nodes,
        Err(offset) => return too_deep(source, name, false, None, offset),
    };
    emit::module(emit::Input {
        nodes,
        name,
        markdown: None,
        frontmatter: None,
    })
}

/// An empty component and the `LUM1009` error at `offset`: the file nests deeper than
/// [`limits::MAX_NESTING`] and is not parsed.
fn too_deep(
    source: &str,
    name: &str,
    markdown: bool,
    frontmatter: Option<&str>,
    offset: usize,
) -> Component {
    let mut component = emit::module(emit::Input {
        nodes: Vec::new(),
        name,
        markdown: markdown.then(Vec::new),
        frontmatter: frontmatter.map(str::to_owned),
    });
    let start = offset.min(source.len());
    let end = char_boundary_end(source, start, 1);
    component.diagnostics.push(Diagnostic {
        code: NESTED_TOO_DEEP,
        message: format!(
            "the content is nested deeper than {} levels",
            limits::MAX_NESTING
        ),
        span: start..end,
        help: Some(
            "Close the elements or block quotes you open; no document nests this deep.".to_owned(),
        ),
    });
    component
}

/// Returns the smallest valid UTF-8 char boundary in `source` at or after `start + min_bytes`,
/// clamped to `source.len()`.
fn char_boundary_end(source: &str, start: usize, min_bytes: usize) -> usize {
    let mut end = start.saturating_add(min_bytes).min(source.len());
    while end < source.len() && !source.is_char_boundary(end) {
        end += 1;
    }
    end
}

fn parse_options() -> ParseOpts {
    ParseOpts {
        tree_builder: TreeBuilderOpts {
            scripting_enabled: true,
            ..TreeBuilderOpts::default()
        },
        ..ParseOpts::default()
    }
}

/// Returns the largest valid UTF-8 char boundary in `s` at most `start + max_bytes`.
fn chunk_end(s: &str, start: usize, max_bytes: usize) -> usize {
    let mut end = start.saturating_add(max_bytes).min(s.len());
    while end > start && !s.is_char_boundary(end) {
        end -= 1;
    }
    if end == start && start < s.len() {
        end = start + s[start..].chars().next().map_or(0, char::len_utf8);
    }
    end
}

/// Feeds `html` to `make_parser` in small UTF-8 chunks, aborting as soon as the DOM nesting depth
/// exceeds `max_depth`. When `find_offset` is true, replays the offending chunk tag-by-tag to
/// return the exact byte offset of the tag that exceeded the limit.
fn parse_with_limit<F>(
    html: &str,
    max_depth: usize,
    find_offset: bool,
    make_parser: F,
) -> Result<Handle, usize>
where
    F: Fn(Sink) -> html5ever::Parser<Sink>,
{
    let mut parser = make_parser(Sink::new(max_depth));
    let mut offset = 0;
    while offset < html.len() {
        let end = chunk_end(html, offset, CHUNK_BYTES);
        parser.process(StrTendril::from_slice(&html[offset..end]));
        if parser.tokenizer.sink.sink.too_deep() {
            return Err(if find_offset {
                exact_too_deep_offset(html, offset, end, max_depth, &make_parser)
            } else {
                offset
            });
        }
        offset = end;
    }
    let (document, too_deep) = parser.finish();
    if too_deep {
        return Err(if find_offset {
            let chunk_start = html.len().saturating_sub(CHUNK_BYTES);
            let mut start = chunk_start;
            while start < html.len() && !html.is_char_boundary(start) {
                start += 1;
            }
            exact_too_deep_offset(html, start, html.len(), max_depth, &make_parser)
        } else {
            html.len()
        });
    }
    Ok(document)
}

fn exact_too_deep_offset<F>(
    html: &str,
    chunk_start: usize,
    chunk_end_pos: usize,
    max_depth: usize,
    make_parser: &F,
) -> usize
where
    F: Fn(Sink) -> html5ever::Parser<Sink>,
{
    let mut parser = make_parser(Sink::new(max_depth));
    let mut pos = 0;
    while pos < chunk_start {
        let next = chunk_end(html, pos, CHUNK_BYTES).min(chunk_start);
        parser.process(StrTendril::from_slice(&html[pos..next]));
        if parser.tokenizer.sink.sink.too_deep() {
            return pos;
        }
        pos = next;
    }
    let mut last_tag_end = chunk_start;
    let mut cursor = chunk_start;
    let bytes = html.as_bytes();
    while cursor < chunk_end_pos {
        let next = bytes[cursor..chunk_end_pos]
            .iter()
            .position(|&b| b == b'>')
            .map_or(chunk_end_pos, |rel| cursor + rel + 1);
        let before = parser.tokenizer.sink.sink.elements_appended();
        parser.process(StrTendril::from_slice(&html[cursor..next]));
        if parser.tokenizer.sink.sink.too_deep() {
            return html[cursor..next]
                .find('<')
                .map(|rel| cursor + rel)
                .or_else(|| {
                    html[last_tag_end..next]
                        .find('<')
                        .map(|rel| last_tag_end + rel)
                })
                .or_else(|| html[..next].rfind('<'))
                .unwrap_or(last_tag_end);
        }
        if parser.tokenizer.sink.sink.elements_appended() != before {
            last_tag_end = next;
        }
        cursor = next;
    }
    html[last_tag_end..chunk_end_pos]
        .find('<')
        .map_or(last_tag_end, |rel| last_tag_end + rel)
}

/// The top-level nodes of `html` parsed as the content of a `<template>`, which accepts any
/// element (`<tr>`, `<li>`) at the top level.
fn fragment(html: &str, find_offset: bool) -> Result<Vec<Handle>, usize> {
    // Fragment mode wraps user content in one synthetic `<html>` element (depth 1).
    let document = parse_with_limit(html, limits::MAX_NESTING + 1, find_offset, |sink| {
        let context = QualName::new(None, ns!(html), local_name!("template"));
        html5ever::parse_fragment(sink, parse_options(), context, vec![], true)
    })?;
    // The fragment's nodes are the children of an `<html>` root.
    let root = first_element(&document);
    Ok(root.map_or_else(Vec::new, |root| root.children.borrow().clone()))
}

/// A full document's content: the `<style>` elements and client scripts of its `<head>`, then
/// the children of its `<body>`.
fn document(html: &str) -> Result<Vec<Handle>, usize> {
    // Document mode wraps user content in `<html>` (depth 1) and `<head>`/`<body>` (depth 2).
    let document = parse_with_limit(html, limits::MAX_NESTING + 2, true, |sink| {
        html5ever::parse_document(sink, parse_options())
    })?;
    let Some(root) = first_element(&document) else {
        return Ok(Vec::new());
    };
    let mut nodes = Vec::new();
    for part in root.children.borrow().iter() {
        match part.html_name() {
            Some("head") => nodes.extend(
                part.children
                    .borrow()
                    .iter()
                    .filter(|node| {
                        node.html_name() == Some("style") || emit::is_client_script(node)
                    })
                    .cloned(),
            ),
            Some("body") => nodes.extend(part.children.borrow().iter().cloned()),
            _ => {}
        }
    }
    Ok(nodes)
}

fn first_element(node: &Handle) -> Option<Handle> {
    node.children
        .borrow()
        .iter()
        .find(|child| matches!(child.data, Data::Element { .. }))
        .cloned()
}

/// Whether `source` is a full document: a doctype or an `<html>` start tag first, or a `<head>`
/// or `<body>` start tag anywhere.
fn is_document(source: &str) -> bool {
    let lower = source.to_ascii_lowercase();
    let mut rest = lower.trim_start_matches(['\u{feff}', ' ', '\t', '\n', '\r', '\x0c']);
    while let Some(after) = rest.strip_prefix("<!--") {
        rest = after
            .split_once("-->")
            .map_or("", |(_, after)| after)
            .trim_start();
    }
    let tag = |text: &str, name: &str| {
        text.strip_prefix('<')
            .and_then(|t| t.strip_prefix(name))
            .is_some_and(|t| {
                t.starts_with(|c: char| c.is_ascii_whitespace() || c == '>' || c == '/')
            })
    };
    rest.starts_with("<!doctype")
        || tag(rest, "html")
        || lower
            .match_indices('<')
            .any(|(i, _)| tag(&lower[i..], "head") || tag(&lower[i..], "body"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn detects_documents() {
        assert!(is_document("<!DOCTYPE html><p>x"));
        assert!(is_document("\u{feff}<!-- c --> <HTML lang=en>"));
        assert!(is_document("<p>x</p><body class=a>"));
        assert!(!is_document("<p>x</p>"));
        assert!(!is_document("<header>x</header><bodyx>"));
    }

    #[test]
    fn diagnostic_spans_land_on_utf8_char_boundaries() {
        let deep = format!("---\na: 1\n---\né{}", "<div>".repeat(513));
        let comp = markdown(&deep, "a.md");
        assert_eq!(comp.diagnostics.len(), 1);
        assert_eq!(comp.diagnostics[0].code, NESTED_TOO_DEEP);
        let _ = &deep[comp.diagnostics[0].span.clone()];

        let script = "é<!--é<script>x</script>";
        let comp = markdown(script, "a.md");
        assert!(!comp.diagnostics.is_empty());
        for diag in &comp.diagnostics {
            let _ = &script[diag.span.clone()];
        }
    }
}
