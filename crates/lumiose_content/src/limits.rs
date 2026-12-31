//! Nesting limits (TASK-169): HTML nesting depth is enforced directly during chunked html5ever
//! tree construction (see `dom::Sink`), and Markdown block quote depth is checked before comrak
//! parses the file so neither parser slows down quadratically on hostile input.

/// Elements (and Markdown block quotes) nested deeper than this make the file an error.
pub(crate) const MAX_NESTING: usize = 512;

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
    fn finds_deep_block_quotes() {
        assert_eq!(quotes_too_deep(&format!("{} x", "> ".repeat(512))), None);
        assert_eq!(
            quotes_too_deep(&format!("a\n{} x", ">".repeat(513))),
            Some(2)
        );
    }
}
