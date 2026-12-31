//! Nesting limits (TASK-169): the HTML tree builder and Markdown's block parser slow down
//! quadratically with nesting depth (100 000 unclosed `<div>`s or `>` markers take seconds), and
//! no real document nests this deep. A cheap scan finds the depth before parsing.

/// Elements (and Markdown block quotes) nested deeper than this make the file an error.
pub(crate) const MAX_NESTING: usize = 512;

/// Elements whose end tag may be omitted: a new one (or the parent's end) closes them, so they
/// do not nest when left open (`<li>a<li>b`).
const OPTIONAL_END: [&str; 21] = [
    "p", "li", "dt", "dd", "option", "optgroup", "tr", "td", "th", "thead", "tbody", "tfoot", "rb",
    "rt", "rtc", "rp", "colgroup", "caption", "head", "body", "html",
];

/// Elements without content.
const VOID: [&str; 16] = [
    "area", "base", "br", "col", "embed", "hr", "img", "input", "keygen", "link", "meta", "param",
    "source", "track", "wbr", "basefont",
];

/// HTML5 §13.2.6.5 start tags that immediately break out of foreign content (`<svg>`/`<math>`).
const FOREIGN_BREAKOUT: &[&str] = &[
    "b",
    "big",
    "blockquote",
    "body",
    "br",
    "center",
    "code",
    "dd",
    "div",
    "dl",
    "dt",
    "em",
    "embed",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "head",
    "hr",
    "i",
    "img",
    "li",
    "listing",
    "menu",
    "meta",
    "nobr",
    "ol",
    "p",
    "pre",
    "ruby",
    "s",
    "small",
    "span",
    "strong",
    "strike",
    "sub",
    "sup",
    "table",
    "tt",
    "u",
    "ul",
    "var",
];

/// HTML5 element scope boundaries across which an unmatched end tag cannot close an outer element.
const SCOPE_BOUNDARY: &[&str] = &[
    "template",
    "table",
    "applet",
    "caption",
    "marquee",
    "object",
    "td",
    "th",
    "foreignobject",
    "desc",
    "title",
    "svg",
    "math",
];

/// The offset of the first start tag of `html` nested deeper than [`MAX_NESTING`] elements, from
/// a scan of its tags (comments and quoted attribute values skipped, HTML raw text elements
/// skipped to their end tag, elements with optional end tags not counted, and open element names
/// tracked so unmatched end tags or HTML `<div/>` cannot reset or bypass depth).
pub(crate) fn html_too_deep(html: &str) -> Option<usize> {
    #[derive(Clone, Copy, PartialEq, Eq)]
    enum Ns {
        Html,
        Foreign,
    }

    let lower = html.to_ascii_lowercase();
    let bytes = lower.as_bytes();
    let mut stack: Vec<(&str, Ns)> = Vec::new();
    let mut at = 0;
    let skip_to = |from: usize, end: &str| {
        lower[from..]
            .find(end)
            .map_or(lower.len(), |i| from + i + end.len())
    };
    while let Some(found) = lower[at..].find('<') {
        let start = at + found;
        let rest = &lower[start..];
        if rest.starts_with("<!--") {
            at = skip_to(start + 4, "-->");
            continue;
        }
        if rest.starts_with("<!") || rest.starts_with("<?") {
            at = skip_to(start + 2, ">");
            continue;
        }
        let closing = rest.starts_with("</");
        let name_start = start + if closing { 2 } else { 1 };
        let name_end = lower[name_start..]
            .find(|c: char| !(c.is_ascii_alphanumeric() || c == '-'))
            .map_or(lower.len(), |i| name_start + i);
        let name = &lower[name_start..name_end];
        if name.is_empty() || !name.starts_with(|c: char| c.is_ascii_alphabetic()) {
            at = start + 1;
            continue;
        }
        // To the tag's `>`, outside quoted values.
        let mut i = name_end;
        let mut quote = None;
        while i < bytes.len() {
            match (quote, bytes[i]) {
                (None, b'"' | b'\'') => quote = Some(bytes[i]),
                (Some(q), b) if b == q => quote = None,
                (None, b'>') => break,
                _ => {}
            }
            i += 1;
        }
        let self_closing = i > name_end && bytes.get(i - 1) == Some(&b'/');
        at = (i + 1).min(lower.len());
        let ns = stack.last().map_or(Ns::Html, |&(_, ns)| ns);
        if closing {
            // Stop searching at HTML5 scope boundaries so e.g. `</div>` inside `<template>` or
            // `<table>` cannot close an outer `<div>`.
            for pos in (0..stack.len()).rev() {
                let open = stack[pos].0;
                if open == name {
                    stack.truncate(pos);
                    break;
                }
                if SCOPE_BOUNDARY.contains(&open) {
                    break;
                }
            }
            continue;
        }
        if ns == Ns::Foreign {
            if FOREIGN_BREAKOUT.contains(&name) {
                while let Some(&(_, frame_ns)) = stack.last() {
                    if frame_ns == Ns::Html {
                        break;
                    }
                    stack.pop();
                }
            } else {
                if self_closing {
                    continue;
                }
                let child_ns =
                    if matches!(name, "foreignobject" | "desc" | "title" | "annotation-xml") {
                        Ns::Html
                    } else {
                        Ns::Foreign
                    };
                stack.push((name, child_ns));
                if stack.len() > MAX_NESTING {
                    return Some(start);
                }
                continue;
            }
        }
        if OPTIONAL_END.contains(&name) || VOID.contains(&name) {
            continue;
        }
        if matches!(name, "svg" | "math") {
            if !self_closing {
                stack.push((name, Ns::Foreign));
                if stack.len() > MAX_NESTING {
                    return Some(start);
                }
            }
            continue;
        }
        if matches!(
            name,
            "script"
                | "style"
                | "textarea"
                | "title"
                | "xmp"
                | "iframe"
                | "noembed"
                | "noframes"
                | "plaintext"
        ) {
            at = skip_to(at, &format!("</{name}"));
            continue;
        }
        // In HTML mode, `/` on a non-void element is ignored by the HTML5 parser, so `<div/>`
        // still opens a nested element.
        stack.push((name, Ns::Html));
        if stack.len() > MAX_NESTING {
            return Some(start);
        }
    }
    None
}

/// The offset of the first line of `markdown` whose block quote markers (`>`) nest deeper than
/// [`MAX_NESTING`].
pub(crate) fn quotes_too_deep(markdown: &str) -> Option<usize> {
    let mut offset = 0;
    for line in markdown.split_inclusive('\n') {
        let markers = line
            .bytes()
            .take_while(|b| matches!(b, b'>' | b' ' | b'\t'))
            .filter(|&b| b == b'>')
            .count();
        if markers > MAX_NESTING {
            return Some(offset);
        }
        offset += line.len();
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn finds_deep_nesting() {
        assert_eq!(html_too_deep(&"<div>".repeat(512)), None);
        assert_eq!(html_too_deep(&"<div>".repeat(513)), Some(512 * 5));
        assert_eq!(html_too_deep(&"<div></div>".repeat(10_000)), None);
        // Self-closing HTML non-void elements, unmatched end tags, and self-closing foreign raw
        // text tags cannot bypass the nesting limit.
        assert_eq!(html_too_deep(&"<div/>".repeat(513)), Some(512 * 6));
        assert_eq!(html_too_deep(&"<div></span>".repeat(513)), Some(512 * 12));
        assert!(html_too_deep(&format!("<svg><style/>{}", "<div>".repeat(513))).is_some());
        assert!(html_too_deep(&format!("<svg>{}", "<div/>".repeat(513))).is_some());
        assert!(html_too_deep(&"<div><template></div>".repeat(513)).is_some());
        assert!(html_too_deep(&"<div><table></div>".repeat(513)).is_some());
        assert_eq!(html_too_deep(&"<svg><g/></svg>".repeat(1000)), None);
        // Optional end tags, void and self-closing elements, comments and raw text do not nest.
        assert_eq!(html_too_deep(&"<li>a<p>b<br><img/>".repeat(10_000)), None);
        assert_eq!(
            html_too_deep(&format!("<script>{}</script>", "<div>".repeat(1000))),
            None
        );
        assert_eq!(
            html_too_deep(&format!("<!--{}-->", "<div>".repeat(1000))),
            None
        );
        assert_eq!(html_too_deep(&"<a title='<div>'>".repeat(400)), None);
        assert_eq!(quotes_too_deep(&format!("{} x", "> ".repeat(512))), None);
        assert_eq!(
            quotes_too_deep(&format!("a\n{} x", ">".repeat(513))),
            Some(2)
        );
    }
}
