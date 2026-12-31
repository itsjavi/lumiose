---
id: TASK-672
title: 'UI site pages: Preview/Code toggle and a sticky On this page nav'
status: Done
assignee: []
created_date: '2026-12-30T23:36:43Z'
updated_date: '2026-12-31T13:03:33Z'
field_updated_at:
  status: '2026-12-31T13:03:33.394Z'
  content: '2026-12-31T13:03:33.394Z'
labels:
  - web
  - ui
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-97
priority: medium
type: enhancement
ordinal: 665000
workflow_history:
  - at: '2026-12-30T23:36:45Z'
    status: To Do
  - at: '2026-12-31T11:48:49Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T12:15:33Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T13:03:33Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-97. A live example shows its preview above its code, with no way to switch between them as other UI library sites do. UI pages already have an "On this page" list (apps/web/src/components/UiComponentPage.stsx), but it sits inline after the intro, so it is easy to miss on long pages. Base UI's, Radix's and shadcn's sites are the references.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Each live example has a Preview/Code toggle that works with the keyboard and screen readers
- [x] #2 UI pages have a sticky On this page nav with anchors to their sections, which adapts to narrow screens
- [x] #3 Every page reflows at 320 px with no horizontal scroll
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. A shared UiExample component (apps/web): a figure with a Preview/Code tab bar built on the site-kit Tabs (the APG tabs pattern of @lumiose/ui: server-rendered state, arrow keys from lu-tabs' script), the copy button in the bar for both states, preview selected by default. Without scripting (@media (scripting: none)) both panels show and the tabs hide. Used by the hero at the top of a component page (with the first example's code) and by every other live example (UiProse).
2. An OnThisPage island (client:idle) after DocSteps' pattern: Examples (each live example, named by its ### heading or its component's name) then Sections (the ## headings). From $bp.xl a sticky side rail beside the article; below, a closed disclosure after the page head. The island marks the section and example being read (aria-current=location) and keeps the current link in the rail's view.
3. The article becomes a grid (head, rail, body), so TASK-671's reorder of the Markdown drops in: the nav reads the page's headings and demos, not a fixed order.
4. Update ui.e2e.ts and a11y.e2e.ts for the toggle and the nav; screenshots in backlog/assets/task-672-*.png.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Built (commits 33b799d7, 5f099127):

- Preview/Code switch: apps/web/src/components/UiExample.stsx wraps every live example of a component page, the hero at the top included (it now shows the first example's code too). It is @lumiose/ui's Tabs (APG tabs: server-rendered state, automatic activation with the arrow keys, Home/End), the tab list named '<example> example', the preview selected by default, the copy button in the bar for both views ('Copy code: <example>'), the language label hidden below $bp.sm. The code panel is not a tab stop of its own (its scrolling pre is). Nothing moves when the script loads: the server HTML is the final state. Switching changes the figure's height (as shadcn's and Radix's do); the bar stays put under the pointer. Without scripting (@media (scripting: none)) the tabs and the copy button hide and the code follows the preview. site-kit's CodeBlock gained frame={false} so the example draws one frame.
- On this page: apps/web/src/islands/OnThisPage.stsx (client:idle, after DocSteps' pattern) lists Examples (every live example: its ### heading if it opens one, else its component's name in words, e.g. DeleteProject -> 'Delete project'; the first links to #live) then Sections (the ## headings). From $bp.xl (1280 px) it is a sticky rail right of the article that scrolls on its own when long and marks the example and the section being read with aria-current=location (text colour, weight and a rule, not colour alone); at the end of the page the last heading in view counts. Below 1280 px it is a closed disclosure right after the head; a followed link closes it. Without JavaScript the links and the disclosure work; only the marking needs the island.
- Layout: the article is a grid (head, body, rail), and the nav reads headings and demos in page order, so TASK-671's reorder needs no change here. Beside the rail the body is about 44rem, so usage and props now sit side by side only when the body is at least 46rem wide (a container query); from 1280 px they stack.
- apps/web/CONTRIBUTING.md describes the switch and the nav.

Checks: pnpm vitest run apps/web/src (65 passed, new tests for example names and the page's examples); lumiose check for @lumiose/web and @lumiose/site-kit; oxlint clean for the changed files; Playwright static project ui.e2e.ts + a11y.e2e.ts, 201 passed, 1 skipped (screenshots), including new tests for the switch (keyboard, click, copy), the no-JS view and the nav (rail, sticky, aria-current, phone disclosure), axe WCAG 2.2 AA on every UI page in light and dark, 320 px reflow with text spacing and visible focus. A script over all 57 component pages at 320 px found no horizontal scroll in either view.

Screenshots (dev server): backlog/assets/task-672-desktop-light.png, task-672-desktop-dark.png, task-672-preview-view.png, task-672-code-view.png, task-672-rail-current.png (dark, Styling marked), task-672-phone.png, task-672-phone-nav-open.png (320 px, dark).

Not verified: a real screen reader (only the accessibility tree via Playwright's aria snapshot); Safari and Firefox (::details-content, which keeps the rail open, is the same rule the docs shell's sidebar uses). The guides (Theming, Installation, Virtualizer) render through DocArticle and keep preview-above-code: not changed here.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Every live example on a UI component page, including the top one, is wrapped in UiExample: a Preview/Code switch built on @lumiose/ui Tabs (arrow keys, Home/End, named "<example> example", Preview selected), with the copy button in its bar for both views; without JavaScript the tabs and copy button hide and the code shows below the preview. OnThisPage lists Examples first (named by their ### heading or component name, unique on all 57 pages), then Sections; from 1280 px it is a sticky rail beside the article that highlights the current example and section (text, weight and a rule, not colour alone), below that a closed disclosure after the page head. It reads headings in any order, so TASK-671's reorder drops in. site-kit CodeBlock gained `frame={false}`; apps/web/CONTRIBUTING.md describes both. Checked: 62 site tests after rebase, ui.e2e and a11y.e2e (201 passed: keyboard, click, copy, no-JS, rail, sticky, highlighting, phone disclosure, axe WCAG 2.2 AA on every UI page light/dark, 320 px reflow with text spacing), no horizontal scroll at 320 px on all 57 pages; screenshots backlog/assets/task-672-*.png. Not checked: Safari, Firefox, screen readers.
<!-- SECTION:FINAL_SUMMARY:END -->
