---
id: TASK-290
title: LUM2001 warnings in components that only render on the server
status: To Do
assignee: []
created_date: '2026-10-14T03:30:00Z'
updated_date: '2026-12-22T03:57:11Z'
field_updated_at:
  assignee: '2026-12-22T03:54:58.829Z'
  content: '2026-12-22T03:57:11.690Z'
labels:
  - diagnostics
  - dx
dependencies: []
priority: low
ordinal: 292000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Found in the itsjavi.com port to Lumiose 0.4.0 (the port's FINDINGS.md), gap 12. LUM2001 flagged 13 values derived once from props in components that are never used in an island (static cards and rows). Making them lazy is harmless but is ceremony for code that never reacts. The compiler cannot know whether a component will run in the browser; options: keep it, lower its severity for props-only derivations, or document why it applies to server components.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 A decision is recorded and the LUM2001 docs explain the server-component case
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Nova (2026-10-23), from the private-app port (TASK-492): 19 LUM2001 warnings in components that only render on the server (summary components, the SEO head component, graph sections), all props-only derivations. LUM2003 has the same issue as an error: TASK-523.
<!-- SECTION:NOTES:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:11Z

> What should LUM2001 do in components that only render on the server? The compiler can't know whether a component ever runs in the browser.
>
> - Keep the warning.
> - Lower it to a hint for values derived from props.
> - Add a per-file or per-component opt-out.
>
> Recommendation: keep it and document the lazy-derivation idiom.
<!-- SECTION:QUESTIONS:END -->
