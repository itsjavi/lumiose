//! Files nested deeper than any document are an error (`LUM1009`), found before parsing: the HTML
//! tree builder and Markdown's block parser slow down quadratically with depth (TASK-169).

use std::time::Instant;

use lumiose_compiler::{Code, Severity};
use lumiose_content::{NESTED_TOO_DEEP, html, markdown};

#[test]
fn the_code_is_a_registered_error() {
    let code = Code::from_id(NESTED_TOO_DEEP).expect("registered");
    assert_eq!(code.info().default_severity, Severity::Error);
}

#[test]
fn deep_files_are_errors_and_fast() {
    let start = Instant::now();
    let cases = [
        (html(&"<div>".repeat(100_000), "a.html"), 512 * 5),
        (markdown(&format!("{} x", ">".repeat(100_000)), "a.md"), 0),
        (
            markdown(
                &format!("---\na: 1\n---\n{}", "<div>".repeat(100_000)),
                "a.md",
            ),
            13,
        ),
    ];
    for (component, at) in cases {
        let codes: Vec<_> = component
            .diagnostics
            .iter()
            .map(|d| (d.code, d.span.start))
            .collect();
        assert_eq!(codes, [(NESTED_TOO_DEEP, at)]);
        assert!(
            component
                .source
                .contains("export default function Content()")
        );
    }
    assert!(start.elapsed().as_secs() < 5, "{:?}", start.elapsed());
}

#[test]
fn ordinary_nesting_is_fine() {
    for component in [
        html(&"<li>a<p>b".repeat(20_000), "a.html"),
        html(&"<div>".repeat(512), "a.html"),
        html(
            &format!("<!DOCTYPE html><html><body>{}", "<div>".repeat(512)),
            "a.html",
        ),
        html(
            &format!("{}x{}", "<div>".repeat(500), "</div>".repeat(500)),
            "a.html",
        ),
        html(&"<div></div>".repeat(10_000), "a.html"),
        html(&"<svg><g/></svg>".repeat(1_000), "a.html"),
        html(
            &format!("<script>{}</script>", "<div>".repeat(1_000)),
            "a.html",
        ),
        html(&format!("<!--{}-->", "<div>".repeat(1_000)), "a.html"),
        html(&"<a title='<div>'>".repeat(400), "a.html"),
        html(&"<div><table></div>".repeat(513), "a.html"),
        html(
            &format!("<math><annotation-xml>{}", "<section/>".repeat(513)),
            "a.html",
        ),
        markdown(&format!("{} x", "> ".repeat(100)), "a.md"),
    ] {
        assert!(
            component.diagnostics.is_empty(),
            "{:?}",
            component.diagnostics
        );
    }
}

#[test]
fn html5_edge_cases_cannot_bypass_nesting_limit() {
    let start = Instant::now();
    let deep = "<div>".repeat(513);
    let deep_self_closing = "<div/>".repeat(513);
    let deep_sections = "<section/>".repeat(513);
    let cases = [
        deep.clone(),
        deep_self_closing.clone(),
        "<div></span>".repeat(513),
        "<template>".repeat(513),
        format!("<!DOCTYPE html><html><body>{deep}"),
        format!("<svg><style/>{deep}"),
        format!("<svg>{deep_self_closing}"),
        "<div><template></div>".repeat(513),
        "<div><table><td></div>".repeat(513),
        format!("<div a=x'>{deep}"),
        format!("<div \">{deep}"),
        format!("</div'>{deep}"),
        format!("<div=='>{deep}"),
        format!("<script!>{deep}"),
        "<svg a=/>".repeat(513),
        format!("<div><svg></div>{deep_sections}"),
        format!("<!-->{deep}"),
        format!("<!--->{deep}"),
        format!("<!-- --!>{deep}"),
        "<rb>".repeat(513),
        format!("<math><mi>{deep_sections}"),
        format!("<math><annotation-xml encoding=\"text/html\">{deep_sections}"),
        format!("<svg></br>{deep_sections}"),
        format!("<svg></p>{deep_sections}"),
        format!("<svg><font color=x/>{deep_sections}"),
        "<div/>".repeat(100_000),
        "<div></span>".repeat(100_000),
        format!("<svg><style/>{}", "<div>".repeat(100_000)),
    ];
    for input in &cases {
        let component = html(input, "a.html");
        assert_eq!(
            component
                .diagnostics
                .iter()
                .map(|d| d.code)
                .collect::<Vec<_>>(),
            [NESTED_TOO_DEEP],
            "expected LUM1009 for prefix {:?}",
            &input[..input.len().min(64)]
        );
        // Span must always lie on valid UTF-8 char boundaries.
        let _ = &input[component.diagnostics[0].span.clone()];
    }
    assert!(start.elapsed().as_secs() < 5, "{:?}", start.elapsed());
}
