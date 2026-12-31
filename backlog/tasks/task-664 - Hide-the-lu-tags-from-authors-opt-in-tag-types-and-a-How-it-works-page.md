---
id: TASK-664
title: 'Hide the lu-* tags from authors: opt-in tag types and a How it works page'
status: Done
assignee: []
created_date: '2026-12-30T23:36:24Z'
updated_date: '2026-12-31T14:20:10Z'
field_updated_at:
  status: '2026-12-31T14:06:40.959Z'
  content: '2026-12-31T14:20:10.500Z'
labels:
  - ui
  - dx
  - docs
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-94
priority: medium
type: enhancement
ordinal: 657000
workflow_history:
  - at: '2026-12-30T23:36:26Z'
    status: To Do
  - at: '2026-12-31T13:49:29Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T14:03:24Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T14:06:40Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-94. Importing @lumiose/ui adds 29 `lu-*` tags to JSX autocomplete through module augmentation in each component (for example packages/ui/src/menu/menu.tsx:27-37), component pages open by describing their element, and Styling sections use tag selectors (doc-13 section 2).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The JSX tag types live in an opt-in entry whose name is approved on this task
- [x] #2 Importing @lumiose/ui adds no `lu-*` entry to JSX autocomplete
- [x] #3 No Styling section uses a tag selector, and each documented hook has a class or state equivalent
- [x] #4 One How it works page documents each element's properties and DOM events, and component pages link to it
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Feasibility: can the lu-* JSX types leave the global JSX.IntrinsicElements while the shipped .tsx sources still type-check in an app's program? lumiose's IntrinsicElements already has a `${string}-${string}` custom-element signature (HTMLProps<any> & any attributes), so the sources type-check without the augmentations; the precise types can live in an opt-in file the package's own tsconfig includes.
2. Move the 29 augmentations to src/elements.ts (@lumiose/ui/elements, exports + publishConfig), keep selectedcontent (a native element) in select.tsx. Type test: fixture programs under src/test/app-types checked by tsc as an app's program is.
3. Docs: replace tag selectors in Styling sections with class/state hooks (adding hooks in component CSS/theme sources where only a tag selector exists); new How it works page with each element's properties and DOM events; component pages link to it. Regenerate llms/catalog and site demos.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Step 1 (feasibility), 2026-12-31: feasible with no runtime cost. lumiose's JSX.IntrinsicElements already has a custom-element signature (`${string}-${string}`: HTMLProps<any> plus any attribute), so the components' sources type-check in an app's program without the 29 augmentations; the compiler reads no types, so compiled output, hydration and property/attribute handling are unchanged (only type-only `declare module` blocks left the files). The precise types moved to packages/ui/src/elements.d.ts, exported as `@lumiose/ui/elements` (types condition only; a declaration file because a tsconfig `types` entry resolves only declarations). The package's tsconfig includes it, so its own type check keeps the precise prop types. `selectedcontent` (a native element missing from lib.dom) stays in select.tsx. Evidence: src/elements.types.test.ts runs tsc on two fixture programs in src/test/app-types: app.tsx imports @lumiose/ui and asserts that the declared lu-* keys of JSX.IntrinsicElements (key-remapped, so the template signature is left out; a plain Extract<keyof …> is vacuous because the signature absorbs the literals) are never, with zero errors in the 109 ui source files it type-checks; adding the elements import to it fails that assertion (the old state). elements.tsx opts in and checks lu-menu/lu-tabs/lu-combobox are typed and open="yes" is an error, with skipLibCheck off so the declaration file is checked. Both opt-in forms (import type {} and tsconfig types) checked from examples/ui-e2e with a temporary config.

Step 2 (docs), 2026-12-31: packages/ui/docs/how-it-works.md (Overview guide) explains native first, the light-DOM elements, the per-page scripts, driving the elements from a script, the opt-in @lumiose/ui/elements types (both forms), and lists each of the 29 elements' properties, methods and DOM events (from the element classes and their dispatches). Moved there: Menu's and Combobox's 'the element is also an API' blocks, Tabs' 'The element' note, Scroll Area's events and methods, File Upload's DOM events and invoker commands, Splitter's events, Avatar's status property; those pages and every other page with an element link to it (Without JavaScript section or the moved spot). Summaries that described the element now name the script (accordion, angle-slider, clipboard, combobox, file-upload, number-field, otp-field, scroll-area, slider, splitter, steps, tabs, toast). Styling sections: no tag selector left (checked with a script over every Styling section). Hooks that were documented only as tag selectors now point at Root with a class and its state: Field (:has([aria-invalid]), :focus-within, [data-validating]), Combobox (:disabled, :invalid, :user-invalid), Number Field ([data-scrubbing]), and the 'style lu-x' openers of Angle Slider, Clipboard, Color Field, Date Field, Editable, Inline Autocomplete, Input Group, Marquee, Password Field, Steps; every one of those Roots spreads its props (class included) onto the element. Menubar's triggers: [role="menubar"] > [role="none"] > [role="menuitem"], which the server HTML already renders (5 matches on the site's Menubar page), so no CSS change was needed; the default theme keeps its own internal tag path. Checks: @lumiose/ui tests 164 files / 1294 tests pass, typecheck clean, docs:check clean, CLI docs tests 35 pass, apps/web vitest pass (content 45), lumiose check clean in apps/web and examples/ui-e2e, lint 0 errors, ui:demos unchanged (112). The page renders on the site dev server at /ui/how-it-works, listed under Overview, no console errors (screenshots at 1280 px viewed, not committed). Not run: pnpm check, Playwright suites (no component output changed), cargo.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Importing @lumiose/ui adds no lu-* entry to JSX: the 29 per-component tag declarations moved into packages/ui/src/elements.d.ts, published as the opt-in `@lumiose/ui/elements` types entry (`import type {} from "@lumiose/ui/elements"` or tsconfig `types`); the component sources type-check through Lumiose's catch-all custom-element type, so compiled output, hydration and property handling are unchanged, and the package's own tsconfig keeps the precise types. A fixture test proves no lu-* key without the opt-in and typed tags with it (skipLibCheck off). Docs: a How it works page (native first, light-DOM elements, per-page scripts, each element's properties, methods and events), linked from all 30 pages with an element; first paragraphs name the script, not the element; no Styling section uses a tag selector (Field, Combobox, Number Field and ten Roots got class/state equivalents; Menubar triggers documented by role). Checked after rebase: 1,307 UI tests, 217 site and CLI tests, typecheck, docs checks, lumiose check in the site and fixture, pack:check. Open question for the user: should @lumiose/ui/elements also export the element classes (names to choose) for other frameworks?
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-30T23:37:47Z

> Name of the opt-in entry for the `lu-*` JSX tag types (decision-94), used when driving the elements from other frameworks. Suggested: `@lumiose/ui/elements`, imported for its types only (`import type {} from "@lumiose/ui/elements"` or a `types` entry in tsconfig).

Answered 2026-12-31T00:09:40Z

> User, 2026-12-30: `@lumiose/ui/elements`.

### Q2

Asked 2026-12-31T14:20:09Z

> Should @lumiose/ui/elements also export the element classes for scripts in other frameworks, and under which names?

Answered 2026-12-31T14:20:10Z

> User, 2026-12-31: export whatever is useful, and make the naming consistent.
<!-- SECTION:QUESTIONS:END -->
