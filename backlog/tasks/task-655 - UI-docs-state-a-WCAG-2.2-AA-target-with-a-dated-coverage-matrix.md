---
id: TASK-655
title: 'UI docs: state a WCAG 2.2 AA target with a dated coverage matrix'
status: Done
assignee: []
created_date: '2026-12-30T23:35:59Z'
updated_date: '2026-12-31T00:30:34Z'
field_updated_at:
  status: '2026-12-31T00:30:34.493Z'
  content: '2026-12-31T00:30:34.493Z'
labels:
  - ui
  - a11y
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-98
  - decision-100
priority: high
type: docs
ordinal: 647000
workflow_history:
  - at: '2026-12-30T23:36:02Z'
    status: To Do
  - at: '2026-12-31T00:22:44Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T00:28:44Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T00:30:34Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The README says every component meets WCAG 2.2 AA, but no screen-reader pass was recorded (TASK-361, AC #2) and both reviews found failures (doc-13 F4, doc-14 finding 12). decision-98 replaces the claim with a target until the evidence exists.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The README and the skill say @lumiose/ui targets WCAG 2.2 AA and is tested with axe and the keyboard in Chromium
- [x] #2 A dated coverage matrix lists what is tested where: axe rules, keyboard, browsers, screen readers, forced colours, reduced motion
- [x] #3 Known open failures are linked from the matrix
- [x] #4 The matrix says that Splitter's single-pointer alternative is the app's to provide
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Find every public WCAG 2.2 AA claim (packages/ui, the agents text, apps/web pages, packages/lumiose/docs); keep DESIGN.md and CONTRIBUTING.md's internal 'must meet' goals.
2. Check the facts in examples/ui-e2e (a11y.ts, playwright config, browsers.ts, ui-browsers.yml).
3. Add packages/ui/docs/accessibility.md: the target, a dated coverage matrix, known gaps linked to component pages (Splitter's single-pointer alternative is the app's).
4. Reword public claims to the target and link the page; register the page on the site if needed and check it renders.
5. Regenerate llms; run the docs tests.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Done in b65ab6f6.
- Claims changed: packages/ui/docs/README.md (Approach: 'A WCAG 2.2 AA target', keyboard bullet narrowed to each page's table), packages/ui/docs/theming.md (contrast minimums only), packages/ui/docs/splitter.md (no longer cites 2.5.7 for keyboard resizing), the lumiose-ui skill (packages/cli/src/agents/index.ts). Kept as internal goals: packages/ui/DESIGN.md, packages/ui/README.md (contributor contract), apps/web/CONTRIBUTING.md and the e2e comments. CHANGELOG untouched.
- New page packages/ui/docs/accessibility.md: status dated 2026-12-31, who owns what, coverage matrix (axe tags from examples/ui-e2e/e2e/a11y.ts, keyboard, focus ring 3:1, contrast, forced colours, reduced motion, reflow incl. reflow.e2e.ts sizes, text spacing, target size incl. select/textarea not measured, RTL, without JavaScript, browsers per ci.yml and ui-browsers.yml, shipping Safari and screen readers not tested) and Known gaps linked to the component pages: Splitter (app provides the single-pointer alternative, decision-100), Field caller id and Description without JS, Tabs hidden required control, Toolbar, Marquee, Editable, Inline Autocomplete, Command, Steps, Slider.
- The site lists the page automatically (guides come from packages/ui/docs); apps/web content test updated. Checked on the dev server (port 5340): /ui/accessibility/ renders, no sideways scroll at 1280 and 320 px. Screenshot: backlog/assets/task-655-accessibility-page.png
- Tests: agents, packages/cli/src/docs, apps/web/src/content (all passed); @lumiose/ui docs:gen + docs:check; lumiose docs:check; pnpm lint exit 0.
- Not verified: the gap entries were taken from doc-13/doc-14 and their open tasks, not reproduced again. Forced-colours emulation coverage per engine was not checked (the page says engines without it skip). The Field caller-id entry must go when TASK-651 lands.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On main: @lumiose/ui's docs say it targets WCAG 2.2 AA and how it is tested (README, the lumiose-ui skill; theming.md now claims only the contrast minimums its table backs; splitter.md no longer cites 2.5.7 for keyboard resizing). New page `packages/ui/docs/accessibility.md` (rendered at /ui/accessibility/) holds the dated status (2026-12-31), who owns which criteria, a coverage matrix (axe tags, keyboard, focus, contrast, forced colours, reduced motion, reflow, text spacing, target size, RTL, no-JS, browsers incl. Playwright Firefox/WebKit, screen readers not tested) and a Known gaps list linked to component pages, including Splitter's app-provided single-pointer alternative. Internal goals (DESIGN.md, packages/ui/README.md, apps/web/CONTRIBUTING.md) stay as goals. Checked: agents, create, docs and site content tests, docs checks, the page at 1280 and 320 px (backlog/assets/task-655-accessibility-page.png). Follow-up: remove each gap from the page as its task lands.
<!-- SECTION:FINAL_SUMMARY:END -->
