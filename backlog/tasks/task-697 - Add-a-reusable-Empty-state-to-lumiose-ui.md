---
id: TASK-697
title: Add a reusable Empty state to @lumiose/ui
status: Done
assignee:
  - '@codex'
created_date: '2026-12-31T14:37:58Z'
updated_date: '2027-01-02T14:09:43Z'
field_updated_at:
  status: '2027-01-02T14:09:43.287Z'
  assignee: '2027-01-02T13:51:26.976Z'
  content: '2027-01-02T14:09:43.287Z'
labels:
  - ui
dependencies: []
references:
  - https://ui.shadcn.com/docs/components/empty
  - backlog/assets/task-697-empty-light.png
  - backlog/assets/task-697-empty-dark.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-93
  - decision-106
modified_files:
  - apps/web/e2e/a11y.e2e.ts
  - apps/web/e2e/ui.e2e.ts
  - apps/web/src/content/ui-gallery.test.ts
  - apps/web/src/content/ui-gallery.ts
  - apps/web/src/ui-demos/index.tsx
  - apps/web/src/ui-demos/themed-components-6.tsx
  - apps/web/src/ui-demos/themed-components-7.tsx
  - apps/web/src/ui-demos/themed-components-8.tsx
  - examples/ui-e2e/e2e/patterns.e2e.ts
  - examples/ui-e2e/src/routes/patterns/page.stsx
  - packages/cli/src/docs/ui.test.ts
  - packages/ui/README.md
  - packages/ui/docs/README.md
  - packages/ui/docs/catalog.json
  - packages/ui/docs/llms-full.txt
  - packages/ui/docs/llms.txt
  - packages/ui/docs/themed-components.md
  - packages/ui/docs/theming.md
  - packages/ui/registry.json
  - packages/ui/scripts/classes.json
  - packages/ui/scripts/gen-catalog.ts
  - packages/ui/src/patterns.test.tsx
  - packages/ui/src/patterns.types.test.tsx
  - packages/ui/src/themes/default.css
  - packages/ui/src/themes/default.rest.css
  - packages/ui/src/themes/theme.test.ts
  - packages/ui/themed/empty.css
  - packages/ui/themed/empty.tsx
  - backlog/assets/task-697-empty-light.png
  - backlog/assets/task-697-empty-dark.png
type: feature
ordinal: 690000
workflow_history:
  - at: '2026-12-31T14:38:01Z'
    status: To Do
  - at: '2027-01-02T13:51:26Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T14:09:43Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4, 5, 6, 7]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Pages and collections need a place to explain why there is no content and what someone can do next. The existing Empty parts in Combobox, Autocomplete and Command are tied to their own results.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 An empty collection can show a title, optional description, optional media and an optional action outside a picker.
- [x] #2 A text-only example and an example with a keyboard-accessible action work at narrow widths and in RTL.
- [x] #3 Package docs, the UI gallery and accessibility tests cover the component.
- [x] #4 Empty is available through the themed component registry and CLI only, with no headless export.
- [x] #5 Examples show plain `Empty.Media` by default and a small themed background around the icon with `<Empty.Media variant="icon">`.
- [x] #6 Empty.Title renders an <h3> by default and takes the render prop of the title parts to change its element
- [x] #7 Empty.Root has no live-region role by default; the docs show role="status" for an empty state that appears after a user action
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Build the themed copy with a local title renderer per decision-112 while the shared helper is pending. Register the pattern and demonstrate plain, icon and live states. Check rendering, installation and the gallery with keyboard, RTL and narrow screens.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
2027-01-01: Empty.Title's render prop comes from TASK-703 (decision-109); build Empty so its Title takes it, or land TASK-703 first.

2027-01-01: decision-112 supersedes decision-109; Empty.Title is a category A part (tag or function render), built with TASK-703.3.

Used a local title renderer per decision-112 while the shared helper is pending. Verified tag and callback rendering, plain and icon media, keyboard access at narrow RTL widths, static markup and the opt-in status message in the gallery guide. Installed both copies with the CLI in a scratch app. Across the two tasks, 26 Chromium checks passed in the dev and production fixtures and 9 passed on the static site. Used existing playground assets for the site because the Rust toolchain lacks the WebAssembly target. The workspace check stopped at a docs typing error. Fixed the example, completed the remaining checks separately and verified both corrected Vitest cases. The docs consistency check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added the themed Empty pattern, its registry entry and live guide examples. The default title is an h3 and the root has no implicit announcement.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T14:38:22Z

> Should Empty be a themed copy-in component only, like Card and Skeleton (suggested for a presentational pattern), or also ship as a headless primitive?

Answered 2026-12-31T14:50:25Z

> Themed copy-in component only, like Card and Skeleton.

### Q2

Asked 2026-12-31T14:50:28Z

> Which JSX parts should Empty expose? Suggested shadcn-style composition with Lumiose names: Empty.Root contains Empty.Header (optional Empty.Media, Empty.Title, optional Empty.Description) and optional Empty.Content for actions. Alternatively, omit Header and put the other parts directly under Root.

Answered 2026-12-31T14:54:32Z

> Keep `Empty.Header` inside `Empty.Root`. The header groups optional `Empty.Media`, `Empty.Title` and optional `Empty.Description`. Optional `Empty.Content` follows the header for actions.

### Q3

Asked 2026-12-31T14:54:34Z

> Should Empty.Media be plain by default with an optional `variant="icon"` for a small themed icon background, or should all media styling be left to the caller?

Answered 2026-12-31T14:56:00Z

> Keep `Empty.Media` plain by default. Give icons a small themed background with `variant="icon"`.

### Q4

Asked 2027-01-01T12:53:36Z

> Which element should Empty.Title render, and how do authors change it? Suggested: an <h3> like Card's Title, changeable per instance.

Answered 2027-01-01T12:53:37Z

> An <h3> by default, like Card. Authors change it with the render prop every title part gets (function or tag name: render="h2", render={(props) => <p {...props} />}); see the render-prop task.

### Q5

Asked 2027-01-01T12:53:37Z

> Should screen readers announce an Empty that appears in the browser (a list emptied by a deletion or a filter)? Suggested: no role by default, and a docs example with role="status" for empty states that appear after a user action.

Answered 2027-01-01T12:53:38Z

> No role by default. The docs show role="status" for an Empty that appears after a user action.
<!-- SECTION:QUESTIONS:END -->
