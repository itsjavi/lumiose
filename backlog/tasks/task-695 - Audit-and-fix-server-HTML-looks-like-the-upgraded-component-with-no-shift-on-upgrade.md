---
id: TASK-695
title: >-
  Audit and fix: server HTML looks like the upgraded component, with no shift on
  upgrade
status: Done
assignee: []
created_date: '2026-12-31T13:30:40Z'
updated_date: '2026-12-31T21:33:23Z'
field_updated_at:
  status: '2026-12-31T19:45:13.834Z'
  content: '2026-12-31T21:33:23.685Z'
labels:
  - ui
  - a11y
  - css
  - test
milestone: m-19
dependencies: []
documentation:
  - doc-16
decisions:
  - decision-107
modified_files:
  - packages/ui/themed/file-upload.css
  - packages/ui/themed/password-field.css
  - packages/ui/docs/file-upload.md
  - packages/ui/docs/password-field.md
  - packages/ui/src/themes/default.css
  - packages/ui/src/themes/theme.test.ts
  - packages/ui/docs/llms-full.txt
priority: high
type: task
ordinal: 688000
workflow_history:
  - at: '2026-12-31T13:30:43Z'
    status: To Do
  - at: '2026-12-31T13:35:28Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T16:46:17Z'
    checked: {ac: [2, 3, 4]}
  - at: '2026-12-31T19:45:13Z'
    from: In Progress
    status: Done
    checked: {ac: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-107 (user, 2026-12-31): with JavaScript disabled, a component should look like its initial state with JavaScript enabled, and loading the script must not shift the layout or swap styles. Known cases: AngleSlider (a plain number input without JavaScript, a dial with it), ColorField and DateField (native inputs until defined), parts hidden until defined that appear on upgrade (Steps triggers, Clipboard, the Editable preview), Combobox's label filled in on load (TASK-685). Others are likely.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 An e2e check covers every component fixture page in light and dark: the render with JavaScript disabled matches the initial render after upgrade within a stated tolerance, and the upgrade records no layout shift
- [x] #2 Every mismatch is fixed, or listed on this task with a proposed fix and a question where the fix changes behaviour or public API
- [x] #3 AngleSlider renders its dial at its value on the server and stays usable without JavaScript
- [x] #4 packages/ui/DESIGN.md states the rule, and each component page's Without JavaScript section matches
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. examples/ui-e2e/e2e/no-js-parity.e2e.ts: every fixture page linked from the index, with JavaScript off and on, light and dark; elements keyed by their place in the server HTML; per component root: size, part geometry and visibility (1px), pixels (cropped full-page screenshots), and layout-shift entries during the upgrade; accepted differences in one list.
2. Run it on every page; record the audit table (difference, proposed fix, behaviour/API change) in the notes, screenshots in backlog/assets/task-695-*.png.
3. AngleSlider: dial rendered and visible on the server at its value, the native number input as the readout/editor in both states, the thumb kept out of focus and the accessibility tree until defined; docs and tests.
4. packages/ui/DESIGN.md: the rule.
5. Easy fixes without behaviour or API change, one commit each, removed from the accepted list.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
### Audit, decision-107

Chromium at 1280 × 720, light and dark. Measurements are CSS pixels, server → upgraded, before interaction. The examples below use the default theme. The screenshots under `backlog/assets/task-695-*.png` show the two states at 390px, except the full AngleSlider grids at desktop width. The regression check keeps its exceptions in `ACCEPTED` in `examples/ui-e2e/e2e/no-js-parity.e2e.ts`. Each reason points to a row below. A passing run still reports those differences and the actual layout-shift entries in differences.json.

| Component | Difference without JavaScript | Fix or proposal | Behaviour or public API |
| --- | --- | --- | --- |
| AngleSlider | Previously a number input alone. The server now draws the 80px dial, arm and markers at the initial value. | Fixed. The native number is the persistent readout. A labelled spinbutton works alone before upgrade. Afterwards the slider owns the name except while the editor has focus. Preserve partial digits until commit, including 352 at step 11. | The readout stays editable. Label, step, reset and submission contracts stay intact. No new API. |
| Checkbox, Radio, RadioGroup, Toolbar | A disabled toolbar control lost its dimming when native disabled became aria-disabled. No movement. | Fixed. Style both disabled states. | No. |
| ColorField | Native color well replaced by a custom swatch. | Fixed. Style the native well at the swatch size and position. The browser still opens its picker. | No. |
| DateField | The 286px input shrank to 250px and the browser icon changed. | Fixed. Reserve the trigger and place the native indicator in its space, with the input hit area under it. A 288 × 36 frame and 286px input now stay put in Chromium. Firefox keeps its own picker. | No. The native segments remain visible and editable. |
| Steps | Hidden triggers and separators collapsed the horizontal wizard from 305px to 108px, the sidebar from 170px to 71px and the nested example from 218px to 49px. | Fixed. Hide the triggers and separators with visibility while retaining their space. Keep inactive panels out of layout and links functional. | No. |
| Clipboard | The copy trigger is hidden. Its box is already reserved. The readonly input stays selectable. | Keep the existing visibility rule. No shift. | No. |
| Editable | Input or textarea instead of preview, area 288 → 246px with edit button, 288 → 282px without one. | Fixed. Reserve the actions for the initial mode and give the native editor the preview frame until hover or focus. Multiline fixture stays 56px tall. | No. Native editing and submission remain available. |
| Marquee | With motion allowed, the toggle squeezed the strip from 320 to 276px and grew one row by 7px. Reduced motion already matched. | Fixed. Reserve the 36px toggle and 8px gap. Keep the native single strip. Clones, edge fades and movement start with the script. Check toggle geometry separately with motion enabled. | No. |
| PasswordField | Masked native input. The reveal button is invisible and already holds its space. | Keep the existing visibility rule. No shift. | No. |
| NumberField | Chromium’s native spinner moved centred text about 8px. Custom steppers already reserve their boxes. | Fixed. Place the native spinner in the end padding. Clicking it still increments the number. | No. |
| Tabs | Anchor positioning puts the indicator over the active tab. Without anchors the active tab draws the selection and the indicator waits for measurement. | Keep the fallback. No measured shift or colour change in Chromium. | No. |
| Slider | Native ranges, position, indicator and initial value text match. | Keep the server variables. No shift. | No. |
| Toast | The server toast moves to the top layer and gains dismissal and timing. Initial pixels match in the fixture. | Keep the server markup and viewport geometry. | No. |
| Splitter | Server panel sizes and separators match within 1px. Dragging, resizing and collapse need script. | Keep the initial size variables. | No. |
| Combobox | Selected text appears on load. Chips add 30px and push the input down. Trigger and clear already reserve space. | TASK-685 covers the label and named hidden value. Use the same resolved labels for server chips, reserve removal controls and avoid duplicate form entries on upgrade. | Yes, form submission changes. See question 1. |
| OTPField | Plain input becomes slots. Height 36 → 44px. Island width 201 → 178px. | Reserve the slots and separator geometry on the server. Keep an actual readable native editor during typing and autofill, including masked values. | The fallback editing presentation needs a choice. See question 2. |
| FileUpload | Native file input below the dropzone gives way to a trigger or the zone. Height 130 → 106px with trigger, 130 → 96px without, 130 → 154px in the island. | Place the native picker and filename in a shared row with the trigger. Keep a labelled native target and room for filenames, including triggerless layouts. | A change to native filename display or hit area needs a choice. See question 3. |
| Avatar | A missing or still-loading image shows the browser’s broken image instead of initials. In the 40px box about 23–25% of light pixels differ. | Keep the image dimensions. Use a server-known fallback when the source is missing. A network failure cannot be known at render time. | Alt text and fallback naming matter. See question 4. |
| ScrollArea | Native bars give way to positioned bars and corner. The island with stickToBottom moves content up 306px without changing the box. | Keep native scrolling. Explore end alignment for overflow without reversing DOM order or overriding restored scroll positions. Headless Chromium hides platform scrollbars. | Initial scroll position changes. See question 5. |
| Dialog open on load | Only /dialog/initial changes from closed to modal. Native open alone would be non-modal. | Keep invoker commands and avoid rendering a non-modal substitute unless approved. | Focus, dismissal and inert background would differ. See question 6. |
| Pagination | Only the localisation test island deliberately enables Next after mounting, changing label contrast by 1.9–3.9% of nav pixels with no resize. Normal Pagination matches. | Move the fixture’s readiness signal to a nonvisual attribute if the disabled state is dispensable. | Fixture only. See question 7. |
| Virtual components — VirtualList, VirtualTable, createVirtualizer | The list’s 40,000px total and table viewport stay put. 15 table rows become 12 and a clipped spacer grows 63,520 → 63,616px. | Keep the reserved total. Compare visible rows, the viewport and table geometry. Rows wholly below the clipped scroller do not change the first view. | No. |
| Virtual components — VirtualGrid and Command | Fixed cells 424 → 9,640px, shifting the following button (0.00551). Browser-only cards 0 → 16,808px. Estimated grid 81,584 → 16,808px. Command grid 178 → 370px (0.01246). | Reserve a bounded picker viewport. For standalone grids use server estimates based on item count, CSS columns and gaps, then reconcile measured rows. Browser-only examples need an initial window to show content. | Changing the default initial count or sizing contract affects SSR and layout. See question 8. |
| Select, Autocomplete, InlineAutocomplete, ordinary Command | Native selection and input geometry match. A Select label span changes visibility without changing rendered pixels. Closed popups add no height. | Keep current fallbacks. | No. |
| Accordion, Alert, Breadcrumb, Button, CheckboxGroup, Collapsible, ContextMenu, ordinary Dialog, Drawer, Field, Fieldset, Form, Input, InputGroup, Menu, Menubar, Meter, NavigationMenu, Popover, PreviewCard, Progress, Separator, Spinner, Switch, Textarea, Toggle, ToggleGroup, Tooltip | No independent mismatch beyond tolerance in the fixture pages, including nested forms and islands. | Keep current server markup. No fixture here for the separately themed Badge and Card. | No. |

### Questions for the remaining proposals

1. Should TASK-685 also render multiple selections as chips and submit each selected value without JavaScript? What should happen if the visible text was edited before upgrade?
2. Should an empty OTP field show the slot layout and switch to a plain native editor on focus, or retain one visible field until upgrade?
3. Should FileUpload always reserve a filename row, even when the dropzone is the only upgraded target?
4. For an image that fails after the response, is the browser’s broken-image indication acceptable without JavaScript, or should initials take precedence over the image?
5. Should stickToBottom start at the end without JavaScript too, even where that would conflict with browser scroll restoration?
6. Should an initially open dialog wait for modal support on hydration or show non-modal content on the server?
7. Should the localisation fixture retain its explicitly disabled Next button before hydration, or signal readiness without changing the button state?
8. Should grids reserve estimated total height and render an initial window by default, or keep those choices with the app, including browser-only grids?

### Visual evidence

- angle-slider  [no-js light](../assets/task-695-angle-slider-no-js-light.png) · [js light](../assets/task-695-angle-slider-js-light.png) · [no-js dark](../assets/task-695-angle-slider-no-js-dark.png) · [js dark](../assets/task-695-angle-slider-js-dark.png)
- steps  [no-js light](../assets/task-695-steps-no-js-light.png) · [js light](../assets/task-695-steps-js-light.png) · [no-js dark](../assets/task-695-steps-no-js-dark.png) · [js dark](../assets/task-695-steps-js-dark.png)
- marquee  [no-js light](../assets/task-695-marquee-no-js-light.png) · [js light](../assets/task-695-marquee-js-light.png) · [no-js dark](../assets/task-695-marquee-no-js-dark.png) · [js dark](../assets/task-695-marquee-js-dark.png)
- editable  [no-js light](../assets/task-695-editable-no-js-light.png) · [js light](../assets/task-695-editable-js-light.png) · [no-js dark](../assets/task-695-editable-no-js-dark.png) · [js dark](../assets/task-695-editable-js-dark.png)
- date-field  [no-js light](../assets/task-695-date-field-no-js-light.png) · [js light](../assets/task-695-date-field-js-light.png) · [no-js dark](../assets/task-695-date-field-no-js-dark.png) · [js dark](../assets/task-695-date-field-js-dark.png)
- number-field  [no-js light](../assets/task-695-number-field-no-js-light.png) · [js light](../assets/task-695-number-field-js-light.png) · [no-js dark](../assets/task-695-number-field-no-js-dark.png) · [js dark](../assets/task-695-number-field-js-dark.png)
- color-field  [no-js light](../assets/task-695-color-field-no-js-light.png) · [js light](../assets/task-695-color-field-js-light.png) · [no-js dark](../assets/task-695-color-field-no-js-dark.png) · [js dark](../assets/task-695-color-field-js-dark.png)
- avatar  [no-js light](../assets/task-695-avatar-no-js-light.png) · [js light](../assets/task-695-avatar-js-light.png)
- combobox  [no-js light](../assets/task-695-combobox-no-js-light.png) · [js light](../assets/task-695-combobox-js-light.png)
- file-upload  [no-js light](../assets/task-695-file-upload-no-js-light.png) · [js light](../assets/task-695-file-upload-js-light.png)
- otp-field  [no-js light](../assets/task-695-otp-field-no-js-light.png) · [js light](../assets/task-695-otp-field-js-light.png)

### Verification and limits

- Chromium dev and production, port 5590 and its preview port. 114 routes per project, including both localisation cases. All 228 parity tests passed. Each loads the page with scripts disabled and enabled in light and dark. Server tags are numbered before parsing. The check pairs instances and compares relative part positions and sizes within 1px. It compares RGB in both directions within a 1px neighbourhood and 40 levels per channel, tolerating the greater of four pixels and 0.1% of the crop. Reserved hidden controls are masked. Virtual pages sample the first viewport and check layout throughout, excluding clipped table rows. Reduced motion is on. The Marquee spec also checks the unreduced toggle track.
- The layout-shift observer starts before navigation, excludes recent input and reports totals above 0.001. After custom element definitions and fonts settle, the check removes focus styling and waits two frames. Each project reported accepted differences on 17 routes and no unexpected differences. Five routes still exceeded the shift threshold in both projects — /combobox, /otp-field, /otp-field/island, /virtual-pickers and /virtualizer/components/cells. The gate is in place, but the literal zero-shift goal in AC 1 remains open.
- Component tests across both projects covered AngleSlider, ColorField, DateField, Steps, Marquee, Editable, NumberField, Toolbar, Form, Field reveal and localisation. 352 passed and 8 skipped across 360 cases after correcting the direct native picker hit area and checking the focused Field editor. No-JS 351 fails the 11-degree step constraint, 352 survives typing, and the form submits it once. Browser role snapshots switched from one slider to one named spinbutton and back. No manual screen reader or Firefox/WebKit run.
- UI package 1,274 tests passed in 163 files. Typecheck, docs:check, theme:check, example formatting and lint passed (52 warnings outside the changed files). The additional CLI docs and theme tests passed. The web demo consistency test reports stale README-1.tsx and index.tsx from the branch base. Neither the README demo source nor those generated files changed in TASK-695. The main branch already has a later update to both files.
- Keep this task In Progress pending decisions. The questions above are proposals only.

Integrated on main: the parity check (examples/ui-e2e/e2e/no-js-parity.e2e.ts; 1 px geometry, 40 RGB levels within a 1 px neighbourhood, at most 0.1% or 4 differing pixels, layout-shift threshold 0.001; light and dark; dev and build), fixes for AngleSlider (dial drawn on the server, the number input as its readout and editor), ColorField, DateField, Steps, Marquee, Editable, NumberField and disabled checkbox/radio styling, DESIGN.md's rule, and the audit table with eight open questions. During integration the docs kept TASK-664's "the script" wording, and AngleSlider's capability entry follows the server-drawn dial. Checked after rebase: parity and AngleSlider e2e (127 passed), 1,316 UI tests, 217 site and CLI tests, typecheck, theme and docs checks. AC #1 stays open: five routes still exceed the shift threshold, listed as accepted differences pending the questions.

Q1 items 1 and 2 verified on the working branch. TASK-685 covers the Combobox selection and form handoff. OTP Field keeps one labelled native editor over a server-sized row of slots and separators. Focus, editing and autofill reveal the editor without JavaScript, including password masking. The island adopts a code entered before upgrade without firing completion. The row stays in place when the slots fill.

Removed both parity exceptions. All 228 Chromium parity cases passed across dev and production. Zero layout-shift entries in light and dark on /combobox, /otp-field and /otp-field/island. Across the 436 parity, Combobox, Autocomplete, OTP Field and Form cases, 428 passed initially and four dev-only script-count checks skipped. Four failures in history restoration and the inline OTP baseline passed after fixes in a focused 22-case run. A further 26 affected cases passed after checking async labels. UI package 1,321 passed, CLI UI docs and web demo checks 15 passed. Both type checks, docs:check, theme:check, formatting and lint passed. Verified native validation, typing, submission, one-time-code hints and masking in Chromium. No real SMS delivery, screen reader, Firefox or WebKit run. AC 1 remains open for other components.

OTP Field at 390px [light without JS](../assets/task-695-otp-row-no-js-light.png) · [light upgraded](../assets/task-695-otp-row-js-light.png) · [dark without JS](../assets/task-695-otp-row-no-js-dark.png) · [dark upgraded](../assets/task-695-otp-row-js-dark.png) · [native editor and masked code](../assets/task-695-otp-row-edit.png). Combobox screenshots are on TASK-685.

Combobox (TASK-685) and OTP Field are on main: Combobox renders its selection and hidden values on the server; OTP Field renders its slot row and separators, and without JavaScript focus reveals the native editor (validation, autofill hints, masking; hydration keeps an entered code). Both parity exceptions removed; /combobox, /otp-field and /otp-field/island record 0 layout shift in dev and build.

Item 8, virtual collections (decision-107). VirtualList, VirtualGrid and VirtualTable render an estimated 900px first window, 400px in pickers. A 1024px width estimates the responsive cell count, capped at 256 items before whole-row rounding. CSS uses actual width, gaps and item count to reserve the remaining space. Existing initial and size props override the window and estimates. The headless primitive keeps initial 0. Its card example supplies a window. Keep measured rows in flow until the first observer delivery, then place them in that frame. Moving to estimates even briefly registered layout shifts before paint.

Chromium dev and production, light and dark, JavaScript off and on. All six virtual routes recorded zero shift with no parity exceptions. The fixed grid stayed at 9,640px, both measured grids at 16,808px and Command at 370px. 88 virtual Playwright cases and 25 virtualizer unit and DOM tests passed, including focus recovery. Chromium and WebKit matched the expected height at ten exact column breakpoints. WebKit emitted the documented ResizeObserver notification while measuring cards.

Production screenshots match byte for byte in each pair.
- Fixed grid at 390px [without JS](../assets/task-695-virtual-cells-no-js.png) · [upgraded](../assets/task-695-virtual-cells-js.png)
- Measured cards at 390px [without JS](../assets/task-695-virtual-cards-no-js.png) · [upgraded](../assets/task-695-virtual-cards-js.png)
- Command [without JS](../assets/task-695-virtual-command-no-js.png) · [upgraded](../assets/task-695-virtual-command-js.png)

Virtual components on main: VirtualList, VirtualGrid, VirtualTable and the virtual pickers server-render an initial window and reserve the estimated range by default (900 px initial viewport, 400 px for pickers, 1,024 px estimated grid width, at most 256 items before whole-row rounding; the existing initial/size/measure/column/gap props still override; no new public API). /virtual-pickers keeps 370 px and /virtualizer/components/cells 9,640 px through the upgrade with 0 layout shift; all six virtual routes pass parity with no accepted differences. Integrated without d86a2f4e (its offscreen virtual Combobox label overlapped TASK-685 on main). Checked after rebase: 1,325 UI tests, virtual-pickers, parity and Combobox e2e (157 passed).

### Q1.4 — Avatar fallback experiment (disposable, no object shipped)

Recommendation — keep the native `<img>` and the separate `Avatar.Fallback`. The server can show initials immediately when both `src` and `srcset` are absent. Keep the script for failures after the response. A no-script network failure still shows the browser's image error. Reconsider `<object>` only as a separate, explicitly approved trade-off.

- In Playwright Chromium 153 and WebKit 26.6, with and without JavaScript, a selected `<picture><source>` returning 404 never fetched the good `<img src>` alternative. The browser selects a candidate before fetching it. A failed request does not trigger a second choice. See [HTML image selection](https://html.spec.whatwg.org/multipage/embedded-content.html#the-picture-element).
- A 40 × 40 `<object data type="image/png">` hid its initials for a valid PNG and showed them for a 404 in both engines. Chromium’s accessibility tree exposed `<img alt>` as a named image, but an object with `aria-label` as a named PluginObject. Adding `role="img"` gave it the image role. The fallback text was also in the tree on failure. A design would need a single name on the wrapper and decorative initials hidden from assistive technology. No manual screen-reader test.
- Both engines lacked `srcset`, `sizes`, `loading`, `decoding` and `decode()` on objects. Objects can embed documents, and [object-src](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/object) applies independently of img-src. With object-src 'none' and img-src 'self', Chromium showed the initials and WebKit left no visible fallback text. Keep restrictive CSP intact.
- A cacheable PNG shared by the image and objects made one server request and none on a second same-origin page. Failed object requests could repeat. Cache reuse in this test does not guarantee request coalescing for other headers or origins.
- In a disposable Lumiose island with scripts held until the fallback appeared, both engines reused the server object node with no hydration warning. Its earlier failure was missed by the island, and it lacks the image's `complete` and `naturalWidth` checks. Changing `data` to a working PNG data URL left Chromium showing initials. WebKit loaded it but did not report the next failure to the island, despite showing the fallback again. The native image recovered and reported the next failure in both. The existing sibling-based API and status script cannot simply swap tags.
- Firefox could not start a local test profile. The recommendation rests on the two tested engines and the [HTML object fallback rules](https://html.spec.whatwg.org/multipage/iframe-embed-object.html#the-object-element).

### Linux browser follow-up

Firefox reserved 304px in a 288px Avatar picker because the transparent native filename still occupied space. After upgrade the wrapping filename takes over. The theme now gives the native text zero font size while keeping the button at 14px. The picker measures 288px in both directions with a 320px viewport. Without JavaScript the native filename remains visible and both inputs accept a file.

- FileUpload at 320px in forced colours [before](../assets/ci-fix-file-upload-320-forced-before.png) and [after](../assets/ci-fix-file-upload-320-forced-after.png), with RTL text spacing [before](../assets/ci-fix-file-upload-320-rtl-before.png) and [after](../assets/ci-fix-file-upload-320-rtl-after.png).

In Chromium the masked eye icons changed how text on the half-opacity disabled input was antialiased. Showing and hiding the icons reproduced the change without running the upgrade. Dimming the text colour instead left every RGB channel of the input identical across the two renders in light and dark. The parity comparison and thresholds are unchanged.

- PasswordField at 320px in light mode [before](../assets/ci-fix-password-field-320-light-before.png) and [after](../assets/ci-fix-password-field-320-light-after.png), in forced colours [before](../assets/ci-fix-password-field-320-forced-before.png) and [after](../assets/ci-fix-password-field-320-forced-after.png).

FileUpload, PasswordField and reflow passed in Linux Chromium dev and build, Firefox and WebKit. All 115 build parity cases passed in Chromium. The parity suite requires Chromium layout shift entries. Axe could not determine the background behind overlapping picker controls. Computed colours for the trigger, file button and readout gave 21:1 in light and dark in all three engines. The UI checks and pnpm check passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Every component on main looks like its upgraded initial state without JavaScript, and no page shifts on upgrade: examples/ui-e2e/e2e/no-js-parity.e2e.ts renders all 114 fixture routes with JavaScript off and after upgrade, in light and dark, dev and build (228 cases), comparing geometry (1 px), pixels (40 RGB levels within 1 px, at most 0.1% or 4 pixels) and layout shift (0.001). Fixed: AngleSlider (dial drawn on the server, the number input as its readout), ColorField, DateField, Steps, Marquee, Editable, NumberField, disabled checkbox/radio, Combobox (TASK-685), OTP Field (slot row, native editor on focus), FileUpload (one picker and filename row), Avatar (initials without a source), ScrollArea (starts at the end via CSS, respects restored scroll), the virtual components (initial window and estimated size by default), and the localisation fixture's readiness signal. Two accepted differences remain, each documented: an initially open Dialog waits for hydration so it opens modal (the user's choice), and an Avatar image that fails over the network can only be replaced by the script (the <object> alternative was evaluated and not adopted: notes). DESIGN.md states the rule. Not checked: Firefox, real Safari, screen readers.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T19:14:07Z

> The eight questions in the notes ("Questions for the remaining proposals").

Answered 2026-12-31T19:14:07Z

> User, 2026-12-31, on the eight proposals:
> 1. Combobox (TASK-685): the server renders the selected label, or chips for multiple with their remove buttons' space reserved, and a hidden named input per selected value, removed on upgrade. Text typed before upgrade stays as the filter; the selection is unchanged.
> 2. OTP Field: render the slot row at its upgraded size; on focus without JavaScript, CSS reveals the real input over the row so typing, autofill and masking work.
> 3. FileUpload: always reserve one row for the native picker or trigger and the chosen filename ("No file chosen" when empty), drop-zone-only layouts included.
> 4. Avatar: render the initials when there is no `src`. For an image that fails later, the user asked whether a picture fallback would work: `<picture>` picks a source by type or media and still shows a broken image on failure; `<object>` shows its fallback content on failure without JavaScript but lacks srcset and lazy loading and names differently. Evaluate the `<object>` approach and propose; don't adopt it without approval.
> 5. ScrollArea `stickToBottom`: start at the end without JavaScript via CSS where browsers support it, without reversing DOM order or overriding restored scroll positions; keep the jump only where CSS can't.
> 6. An initially open Dialog stays closed until upgrade (accepted difference; document it).
> 7. The localisation fixture signals readiness with a nonvisual attribute instead of enabling its Next button.
> 8. Virtual components server-render an initial window and reserve the estimated total height by default (item count, CSS columns, gaps; pickers get a bounded viewport); apps can override.
<!-- SECTION:QUESTIONS:END -->
