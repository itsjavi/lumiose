---
id: doc-14
title: UI library review by gpt-6.3-astra (2026-12-30)
created_date: '2026-12-30T13:20:14Z'
labels:
  - research
  - ui
---
> Independent review of `@lumiose/ui` 0.3.0 at commit `7acceaca`, written on 2026-12-30 by Codex gpt-6.3-astra (xhigh reasoning effort) from the same brief as the other review. The combined summary is in the "UI library review summary" doc in this folder. Paths under `.local/` (scratch apps, scripts, screenshots, raw output) were local evidence and are not committed; relative links in the report point into `.local/reviews/`. The report below is verbatim.

# Independent review of @lumiose/ui 0.3.0

## 1. Verdict

**Keep the server-first design. Fix composition and the machine-readable contract before expanding the catalog.** I could build all three screens with the public imports. Small, ordinary changes such as setting an input id, moving a required field into a tab or putting email between two buttons broke the experience. I would withdraw the package-wide accessibility guarantee today.

| Area | Score | Judgement |
| --- | ---: | --- |
| Developer experience | 7/10 | Typed parts, native form actions and signal bindings work well together, but authors must memorize which part owns the class, the id, the event and the state. |
| AI agent readiness | 5/10 | An agent copying a complete example has a reasonable chance. An agent trusting the advertised structured catalog receives invented JSX names, bad prop types and missing parts. |
| Accessibility | 6/10 | Native semantics and focused widget work carry the common path. I reproduced missing names, inaccessible errors, lost keyboard access and invisible focus outside the usual fixtures. |
| Documentation | 6/10 | Consistent headings and browser notes help experienced readers. Runnable examples arrive late, indexes disagree and some promises contradict both the types and the running controls. |

I reviewed the working tree at `7acceaca`, including the shipped docs, decision-62, decision-92 (M18), doc-9, the UI design guide, CLI, generated agent files, tests and demos. Paths are repository-relative. Below, `src/` and `docs/` mean `packages/ui/src/` and `packages/ui/docs/` unless another package is named. All proposed changes, including every public API or syntax choice, are recommendations for discussion only.

## 2. Should Lumiose ditch custom elements?

**Keep them where they provide a useful lifecycle and remove them from the authoring model.** In the 109 demo files I searched, I found zero hand-authored `<lu-…>` tags. My screens also needed zero. Typing `<Tabs.Root>` gives authors props, context, ids, markup and script loading. Typing `<lu-tabs>` alone would skip that work. Replacing the tag with a div would leave every hand-applied class, signal decision and island rule in my screens intact.

The same word currently means three different things. `<lu-tabs>` is a host that upgrades. `.lu-tabs` is a selector a developer must opt into, even on that host. `.lu-card` is a recipe for ordinary HTML. And `<lu-field>` looks like the first category but is never registered. The documentation teaches all these layers at once.

### Complete rendering and styling map

This covers the public UI families from `src/index.ts:3–478`, including Radio and RadioGroup separately. Hosts and client entry points come from the corresponding `src/<slug>/<slug>.tsx` and `*.script.ts` files. **Every class below is manual** for the default look. Importing the theme alone does not attach it. Nested parts often pick up descendant styles for free. No theme classes are required for a custom design. A dot denotes a CSS class.

| Author writes | What the browser gets | Default theme placement |
| --- | --- | --- |
| Accordion, AngleSlider, Avatar, Clipboard, ColorField, Command, DateField | Registered `lu-accordion`, `lu-angle-slider`, `lu-avatar`, `lu-clipboard`, `lu-color-field`, `lu-command`, `lu-date-field` respectively | Matching class on each Root, e.g. `.lu-angle-slider` |
| Editable, FileUpload, InlineAutocomplete, Marquee, NumberField, OTPField, PasswordField | Registered `lu-editable`, `lu-file-upload`, `lu-inline-autocomplete`, `lu-marquee`, `lu-number-field`, `lu-otp-field`, `lu-password-field` | Matching class on Root |
| ScrollArea, Slider, Splitter, Steps, Tabs, Toolbar | Registered `lu-scroll-area`, `lu-slider`, `lu-splitter`, `lu-steps`, `lu-tabs`, `lu-toolbar` | Matching class on Root. Toolbar controls also need their own button/input styles |
| Autocomplete, Combobox | Both use registered `lu-combobox`, Autocomplete in free-text mode | `.lu-combobox` on either Root |
| Menu, ContextMenu | `lu-menu` for Root and submenus. `lu-context-menu` wraps the context area and another `lu-menu` in Popup | `.lu-menu` on each **Popup**, typically `.lu-button` on Menu.Trigger |
| Menubar, NavigationMenu | `lu-menubar` around Menus. `lu-navigation-menu` around `nav` or nested `div` | `.lu-menubar` on Menubar, `.lu-navigation-menu` on NavigationMenu.Root, style nested Menu popups too |
| ToggleGroup, Toggle | Registered `lu-toggle-group` around native buttons. Standalone Toggle needs an island for its own state changes | `.lu-toggle-group` on the group, `.lu-toggle` on each Toggle |
| Toast | Registered `lu-toast-viewport`, ordinary toast divs, manager in an island for dynamic notices | `.lu-toast-viewport` on Viewport and `.lu-toast` on each Root |
| Field, InputGroup | **Unregistered** `lu-field` and `lu-input-group` wrappers with document-level scripts | `.lu-field` and `.lu-input-group` on Root, e.g. `.lu-input` on Field.Control |
| Button, Checkbox, Switch, CheckboxGroup, RadioGroup, Radio | Native button, checkbox/switch and radio inputs, group fieldsets. Button script and shared checkbox behavior | `.lu-button` on Button, `.lu-checkbox`, `.lu-switch`, `.lu-radio` on control Roots, `.lu-fieldset` on either group |
| Collapsible, Dialog, Drawer | Native details/summary or dialog with client enhancements. Drawer builds on Dialog | `.lu-collapsible` on Root, `.lu-dialog` or `.lu-drawer` on Popup, `.lu-button` on buttons |
| Popover, PreviewCard, Tooltip | Native popover surfaces with client behavior, dialog for modal Popover | `.lu-popover`, `.lu-preview-card` or `.lu-tooltip` on Popup, style the trigger separately |
| Select, Textarea | Native select/options and textarea. Extra script for Select.Item label handling or Textarea autoResize | `.lu-select` on Root, `.lu-textarea` on Textarea |
| Form, Fieldset, Input | Native form, fieldset and input, no dedicated client script | No Form class, `.lu-fieldset` on Fieldset.Root, `.lu-input` on Input |
| Alert, Breadcrumb, Pagination, Progress, Meter, Separator, Spinner | Ordinary HTML, ARIA and/or SVG, no dedicated behavior script | Matching `.lu-alert`, `.lu-breadcrumb`, `.lu-pagination`, `.lu-progress` or `.lu-progress-circle`, `.lu-meter`, `.lu-separator`, `.lu-spinner` on the rendered root or single component |
| VirtualList, VirtualGrid, VirtualTable, createVirtualizer | Lists or table and an island for windowing. createVirtualizer is a helper | No dedicated classes. A table can use `.lu-table` |
| No corresponding standalone component | Semantic HTML chosen by the author | `.lu-card`, `.lu-badge`, `.lu-kbd`, `.lu-kbd-group`, `.lu-button-group`, `.lu-label`, `.lu-table`, `.lu-skeleton` |

There are 27 registrations. The tag is a poor proxy for cost. Accordion's class is empty and the shared panel watcher does the work (`src/accordion/accordion.script.ts:9–13`). Field has no registration but does document-level validation and form integration (`src/field/field.script.ts:196–201,240–258,430–466`). Combobox uses form association, lifecycle, reset and submission (`src/combobox/combobox.script.ts:121–125,323–358,495–519`). DateField uses definition readiness to reveal its custom picker.

Internals leak through the first paragraphs, rendered-element tables, raw tag selectors, `:defined`, intrinsic types, element methods and DOM event names (`src/tabs/tabs.tsx:33`, `docs/tabs.md:78`, `docs/steps.md:197–206`). Keep those details in a DOM reference and preserve documented hooks through a migration. Decision-62 explicitly ruled out a public `data-part` API.

### Options and recommendation, all proposals

| Approach | Benefits | Trade-offs |
| --- | --- | --- |
| A. Keep registrations behind TSX | Existing SSR, per-page scripts, native fallbacks, browser-managed connect/disconnect and form association. Inspectable light DOM, no hydration to use a menu | Global tag registry and version conflicts remain. Authors styling raw hosts still depend on implementation. Move low-level guidance away from the first example |
| B. Attributes and a shared delegated runtime | Ordinary HTML in DevTools, good fit for event-only controls. Can still SSR, skip hydration and run in islands | Need initialization, observer scope, move/removal cleanup, readiness markers, nested ownership and code splitting. A div cannot replace form-associated element internals directly. More form proxies and reset logic. No automatic no-JS or bundle win |
| C. Make all behavior islands | One signal model and component lifecycle, easier app-level instrumentation | Adds runtime, component code, serialization and hydration to pages like Settings. Native controls still work early, composite behavior still waits. More boundaries and slot mistakes unless each complete widget is one island. CSS and accessible markup still require design |
| D. Use the smallest implementation behind one component model | Prefer native controls, delegate simple actions, retain registered elements for owned state, lifecycle or form participation, use islands for app state and virtual windows | Several implementation paths for maintainers. Requires shared interaction tests, stable styling hooks and one accurate API inventory |

**Choose D with A's author-facing boundary.** Start by testing whether Accordion needs a registration and whether Field/InputGroup need special tag names. Preserve existing behavior and readiness first. Avoid a package-wide rewrite without evidence that it changes code an app author writes. No comparative size or speed claim is warranted.

**Theme proposal.** Keep the headless default. Offer one app-level opt-in that gives the appropriate parts their standard styling automatically, including trigger buttons, popup surfaces and nested controls. An opt-in stylesheet targeting stable component-owned hooks or a build-time theme choice can do this without a flag on each part. Keep today's selective class styling available, preserve user classes and unlayered overrides, and define how to opt a subtree out. Authors should choose variants intentionally. Avoid unconditionally adding classes to existing headless apps. Give the eight CSS recipes their own indexed section with semantic copyable HTML. Only add wrappers where they enforce useful structure, semantics or behavior. A card cannot decide whether a section, article or div is appropriate. A button group with roving focus already has a behavioral relative in Toolbar.


## 3. Findings in priority order

### Verified in Chromium, the CLI or source

I would block an unconditional AA sign-off on 1–5. Severity describes the affected workflow. APG recommendations inform the assessment but do not by themselves establish a WCAG failure.

**1 · Blocker · Accessibility and forms — A normal id silently disconnects the label.** In `/invite`, `Field.Control id="invite-email"` rendered that id while `Field.Label` pointed at `ls1-control`. The label's `control` was null and opening the dialog produced axe `label`. I reproduced missing names with Input, Select.Root (`select-name`), DateField and ColorField in `/probe` and `/cases`. Generated ids worked in Settings. `src/field/context.ts:90,160` prefers the supplied id while `src/field/field.tsx:456,506` constructs the label/error target from the root. See also `src/input/input.tsx:57–65`, `src/select/select.tsx:129–135`, `src/date-field/date-field.tsx:153` and `src/color-field/color-field.tsx:198,273,300`. `docs/README.md:143–149` promises a generated control id while `docs/input.md:32–35` allows the override. Establish one id before either part renders, enforce it across all control adapters and test both part orders, SSR, upgrade, islands and label clicks. Until fixed, omit the control id inside Field. [WCAG 4.1.2](https://www.w3.org/WAI/WCAG22/Understanding/name-role-value.html)

**2 · Blocker · Accessibility and forms — Hidden required controls can make Save appear broken.** In `/cases`, submit a Form with Billing active and a required Street address in Shipping. The browser rejected submission, the error text was “Please fill out this field.” in a zero-height hidden panel, and focus stayed on Save. `src/tabs/tabs.tsx:265–279` hides panels without removing controls from validation. `src/field/field.script.ts:294–344` takes over invalid handling and attempts to focus a hidden control. Without the tab script there is no way to reveal it. Provide an invalid-control reveal path through ancestor panels before focusing, plus a visible linked error summary. Document when separate forms are safer. Blindly disabling inactive fields loses submitted values. [WCAG 3.3.1](https://www.w3.org/WAI/WCAG22/Understanding/error-identification.html)

**3 · Major · Keyboard — Toolbar can leave only an email field reachable.** In `/probe` move Right from New to Recipient. The input became the single tab stop. Left, Right, Home and End stayed in it. Tab left the toolbar for the next widget. Returning entered Recipient again. This loses the surrounding commands via normal toolbar navigation, without trapping the user on the page. Email returns null for `selectionStart` and `src/toolbar/toolbar.script.ts:24,81–104` gives it both arrows forever. A toolbar revealed inside the second tab also had two tab stops `[0,0]` before focus. Visibility is checked on connection but the observer misses the ancestor becoming visible (`:38,44–49,65–72`). Give editors with no detectable boundary a documented escape or ordinary tab sequence, re-evaluate on reveal, and test re-entry from both directions. [APG toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) and [selectionStart](https://developer.mozilla.org/en-US/docs/Web/API/HTMLInputElement/selectionStart)

**4 · Major · Focus and motion — Marquee can freeze with keyboard focus offscreen.** I advanced the example animation to 80% of its duration, then focused the first real link. After 400 ms it matched `:focus-visible` and movement was paused. Its horizontal bounds were −333 to −230 relative to a viewport spanning 16 to 273. The visible clone at 102 to 205 was inert and hit testing reached a div. `src/marquee/marquee.script.ts:79–90,624–633` and `src/marquee/marquee.css:179–224` combine transforms, clipping and inert copies. See `examples/ui-e2e/src/routes/marquee/page.stsx:15–39`. Rebase to the visible original or switch to a static, scrollable strip on focus. Keep duplicate content out of the accessibility tree. Avoid interactive clones that look actionable. A separate overflowing example without Toggle animated indefinitely on a 6.63 s loop. Require an effective persistent pause mechanism for nonessential autoplay alongside other content, or default to static without one. Hover/focus pause alone ends when the user moves on. [Focus visible](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html) and [Pause, stop, hide](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)

**5 · Major · Pointer accessibility — Splitter has no equivalent tap-only resize.** The 24 px handle supported arrows (32 to 37), Enter collapse/restore (0 to 37), Home (0) and End (55). The pointer path only provides drag for incremental sizing. Collapse alone cannot set intermediate widths. See `src/splitter/splitter.script.ts:625–803,809–839`, `docs/splitter.md:92–110` and `backlog/docs/architecture/doc-9 - UI-primitives-pitfall-checklist.md:357`. The checklist should distinguish keyboard support from a single-pointer alternative. Provide increment/decrement or an editable size operable by taps. Name the separator after the pane it affects instead of relying on “Resize” (`src/splitter/splitter.tsx:357–379`). [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) and [APG window splitter](https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/)

**6 · Major · Progressive enhancement — Disabled Command links navigate without scripts.** Clicking the disabled LinkItem on `/math?nojs` changed the hash to `#no`. Disabling Root also failed on `/cases?nojs`. `src/command/command.tsx:483–499` retains href and sets `tabindex="-1"` on options. Cancellation lives in `src/command/command.script.ts:712–731`. The enabled link works by pointer, but Tab skips it and arrow navigation needs JS. This undercuts `docs/command.md:63,77,364–369`. Remove the navigable destination for disabled links in SSR. Keep enabled links in native tab order until the composite keyboard handler takes over. Test both independent and inherited disabled states before upgrade.

**7 · Major · DX and events — Typed native listeners disappear.** In one hydrated island I paired Input `on:input` with `onValueChange`, Switch.Root `on:change` with `onCheckedChange`, Select.Root `on:change` with `onValueChange` and Dialog.Popup `on:toggle` with Root `onOpenChange`. The log contained only `value checked selected opened opened` on edit, toggle, select, open and close. These are valid typed props. The same key is written after the spread at `src/input/input.tsx:57–67`, `src/switch/switch.tsx:65–79`, `src/select/select.tsx:129–137` and `src/dialog/dialog.tsx:147–154`. This can silently lose validation or analytics. Compose both listeners once with documented ordering, or exclude reserved keys from the types and pass-through claims. This test says nothing about unrelated events such as `on:close`.

**8 · Major · Agent tooling — The MCP catalog manufactures plausible but false component APIs.** I sent real MCP SDK requests over in-memory transport to the workspace server. The unfiltered response was roughly 190,185 characters for 57 pages. The parser in `packages/cli/src/docs/ui.ts:135–186` infers part ownership from headings and assumes a table shape. Lookup in `packages/cli/src/mcp/index.ts:157–168` uses title/slug spelling. Examples from the captured result follow.

| Request or record | Actual result | Effect |
| --- | --- | --- |
| `Radio`, `RadioGroup`, `OTPField`, `AngleSlider` | No match. `input-group` works | Exact JSX export names fail lookup. 19 page titles have multiple words |
| Parts | `Button.Button`, `Form.Form`, `Color Field.Root`, `Virtual Grid.VirtualGrid` | Invalid code. Even the same record can use `ColorField.Root` in props |
| `Tabs.List.value`, `Steps.Root.index` | Type `both`, defaults `string` and `number` respectively | A column describing applicability becomes the type. See `docs/tabs.md:61–66` and `docs/steps.md:64–68` |
| Combobox, Toolbar | Placement on Item, `focusableWhenDisabled` on Toolbar.Root | An agent supplies a prop to the wrong part |
| Command | Item props such as `value` on Popup, missing Group, GroupLabel, Empty and Status, grouped state callbacks lost, misleading styling extraction | A picker can compile incorrectly or miss its theme. Compare `docs/command.md:38–48,60–79,335` |
| Autocomplete, OTPField, NumberField, Marquee, Toast | Four of eleven Autocomplete parts, grouped form props omitted, required Edge side lost, manager methods treated as props | The model cannot infer omitted props, requiredness or correct part ownership from the tool |

Generate names, part owners, requiredness, types and event signatures from the TS exports. Join reviewed examples, defaults, import paths, CSS, class targets, island and no-JS notes by canonical name. Validate every catalog part and prop against the declarations in CI. Return summaries by default with exact export, alias and slug lookup. Test a generated example for each component. A better prompt cannot repair wrong metadata.

**9 · Major · Semantics — The multiline autocomplete and grid variants misrepresent the widget.** `src/inline-autocomplete/inline-autocomplete.tsx:281–290` puts `role="combobox"` on a textarea. The targeted axe `aria-allowed-role` rule flagged it even though the WCAG-tagged sweep did not. Preserve multiline textbox semantics and supported suggestion relationships, then test announcement and editing behavior with AT. [ARIA in HTML, textarea](https://www.w3.org/TR/html-aria/#el-textarea). On `/virtual-pickers` the Command combobox input controlled a grid and had no `aria-haspopup`, which defaults to listbox for this role. The Combobox trigger also hardcodes listbox while Command.Trigger opens a dialog (`src/command/command.tsx:305–316,339,449`, `src/combobox/combobox.tsx:343–347,363,468,517`). Derive popup type, trigger semantics and the controlled id from the same configuration. [APG combobox](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)

**10 · Major · State and forms — A disabled Toolbar.Input checkbox still toggles.** `/math` accepted a click and changed checked state with scripts running. `src/toolbar/toolbar.tsx:51–55,119–132` accepts input types broadly and uses readonly plus aria-disabled. Readonly cannot disable a checkbox. The button guard at `src/button/button.script.ts:12` does not solve this. Use native disabled where needed or narrow the allowed input types and document keyboard consequences. Test pointer, Space and FormData. See `docs/toolbar.md:45–52`.


**11 · Major · Forms and progressive enhancement — AngleSlider can generate its own invalid value.** `step={11} defaultValue={359}` produced 3 in the SSR number input with max 352. The form failed native step validation with scripts blocked. On upgrade the value became 0. `src/angle-slider/format.ts:43–61` snaps to 363 then takes a degree remainder of 3, which is off the step grid. See `src/angle-slider/angle-slider.tsx:198–201,407–410` and `src/angle-slider/angle-slider.script.ts:170–190`. Wrap the discrete step index consistently, test non-divisors, fractional steps, reset and SSR parity, and document the last reachable value. `docs/angle-slider.md:191–195` describes 359, while step 15 actually gives 345.

**12 · Major · Accessibility and documentation — The scope of the published guarantee exceeds the evidence.** `docs/README.md:47–52` promises every APG keyboard contract and WCAG 2.2 AA across the package. The failures above are counterexamples. `backlog/tasks/task-361 - UI-test-kit.md:26–32` also records manual AT work. State what is covered by the theme, tested compositions, browsers and manual checks. Replace the blanket claim with a target and a dated coverage matrix. Expose open limitations near the relevant example.

**13 · Major · Agent instructions — The generated skill omits the most expensive composition rule.** I ran `lumiose agents init` inside the scratch app. `packages/cli/src/agents/index.ts:226–288` describes imports, native events, labels, CSS and signal state but omits the same-render-context rule, overgeneralizes pass-through props and discourages all ids even where a native label needs one. `docs/README.md:32–40` has the vital detail. In `/boundary`, a page passing Tabs.Tab as children to an island rendering Tabs.Root got an SSR 500 despite correct-looking JSX nesting. The diagnostic in `src/not-inside.ts:6–12` is specific and useful. The skill also says triggers and close buttons work without scripts (lines 285–286), which contradicts Toast.Close in `docs/toast.md:301–302`. Put a failing/successful pair directly in the skill, teach passing data across the boundary, distinguish script enhancement from island state, and explicitly direct the agent to read the component's no-JS section. Include the theme class owner alongside the CSS import and a short list of unavailable Base UI parts.

**14 · Minor · Slider semantics — Reported extrema overstate the allowed range.** With the Hours example's non-crossing thumbs at 9 and 17, End then Right on Start stopped at 17 while both native ranges exposed 0–24 with no updated accessible limits. See `examples/ui-e2e/src/routes/slider/page.stsx:69–84`, `src/slider/slider.tsx:340–355` and `src/slider/slider.script.ts:99–135,244–258`. Expose effective bounds for the relevant collision mode while preserving track geometry, and verify the resulting accessibility tree and announcements. [APG multi-thumb slider](https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/)

**15 · Minor · Steps — SSR progress and focus fall short of the visual state.** With scripts blocked, the progress-only example lacked the current-step marker and hidden completion text, while the link form had current state. The upgrade adds semantics in `src/steps/steps.script.ts:329–364` absent in `src/steps/steps.tsx:345–358`. In the interactive example advancing three times with Next focused left focus on BODY when the final button disabled (`steps.script.ts:405–430`). Render progress semantics on the server and preserve a meaningful focus target or announce completion. Check `docs/steps.md:212–227` against each anatomy.

**16 · Minor · Validation — ColorField.required gives false reassurance.** `src/color-field/color-field.tsx:68–69,305` and `docs/color-field.md:46` present required as native validation. Clearing the native color input yielded black and no valueMissing error. A required attribute cannot establish that the user chose a color. Remove the validation promise or explicitly model selection if that behavior is wanted. [HTML color state](https://html.spec.whatwg.org/multipage/input.html#color-state-(type=color))

**17 · Minor · Discovery and typing — Several indexes are incomplete.** `docs/README.md:73–129` leaves out InputGroup, PasswordField and Splitter. `docs/theming.md:34–87` misses `lu-input-group`, `lu-password-field`, `lu-file-upload` and `lu-splitter` among the 60 class selectors I extracted. `src/form/form.tsx:13` exports FormValues while `src/index.ts:93–95` omits it. The root import raised TS2305. Generate indexes from exports and theme metadata, test named import parity or explicitly document subpath-only types.

**18 · Minor · Readability — A newcomer must assemble a valid example from reference material.** The writing rules in `apps/web/CONTRIBUTING.md:34–46` ask for a runnable example first, very little preamble, one idea at a time and platform details moved out. The first marked `tsx check` example across 57 pages was at median line 75, earliest line 40, Combobox 139 and Menu 163. Import blocks and Anatomy fragments are useful reference but several omit required values, e.g. `docs/tabs.md:11–30`. Terms such as invoker, top layer, roving tab stop and anchor positioning crowd out what to paste. Lead with the smallest named, themed, labelled screen and its execution context. Follow with the island variation, then reference tables, state selectors and platform details. Standardize the four-column tables and explicitly label extra columns. Retain the detailed fallbacks and cross-links. I found no broken local Markdown page links in the scan.

### Suspected risks requiring confirmation

| Severity and area | Evidence and possible consequence | Next check or fix |
| --- | --- | --- |
| Major, assistive technology | `src/toast/toast.tsx:302,334` and `src/toast/toast.script.ts:34–40,250–297,515` use status/alert, focus and hover pauses, visibility handling and a delayed mutation for announcements. A rendered live region, repeated text or manual popover might be silent or read twice on some AT. | Try SSR, insertion, update, identical repeat, high priority, F6, Escape, close/return focus, background tabs and an open modal with VoiceOver and NVDA. Retain the workaround only against observed results |
| Major, cross-browser placement | `src/placement/place.ts:15–36` gates fallback on support for `anchor-name` alone. Partial flip/visibility support may leave edge popups misplaced. `docs/popover.md:269–275` already notes transformed anchors. | Test clipping, zoom, transforms, scroll parents and RTL in engines with partial support. Gate on the actual features used or add a geometry fallback for failed placement |
| Minor, localization | `src/locale/labels.ts:5–24` uses primary language tags and English fallback. `src/number-field/number-field.tsx:368,385` supplies English Increase/Decrease. `src/combobox/combobox.script.ts:84` and `src/command/command.script.ts:51` fold strings. | Check inherited lang versus explicit lang, Turkish casing, accents, non-Latin digits, bidi input and announcements. Share accessible labels and document locale overrides |
| Minor, virtual focus | `src/virtualizer/virtual.tsx:353–412,522–547` supplies grid positions and table counts. `docs/virtual-table.md:131–141` documents no keepFocused for the table. Removing a focused row could drop focus. | Test rapid scroll, keyboard navigation beyond the window, filtering and active-descendant validity. Document a focus strategy for interactive tables |
| Minor, resize behavior | I saw intermittent “ResizeObserver loop completed with undelivered notifications” in the dev console while loading and resizing groups of fixtures. There was no attributable component stack. | Isolate one fixture at a time before assigning a component bug. I did not establish a production failure |


## 4. Friction log from three running screens

Scratch project `.local/reviews/astra-app/`. I reused the UI fixture app's environment and layout and wrote these screens and focused probes. The layout imports `@lumiose/ui/styles.css` and then `@lumiose/ui/themes/default.css` once, followed by fixture layout CSS. The index import and `@lumiose/ui/tabs` subpath worked together. A TSX import brings behavior but does not choose CSS. The all-in-one core sheet is the easiest safe default. There are fewer stylesheet subpaths than component pages. Guessing one CSS entry per export will fail. For example, `@lumiose/ui/tabs.css` exists while `@lumiose/ui/switch.css` does not. Switch needs no dedicated structural sheet. If selecting styles separately, copy the exact import from the page and account for nested primitives.

### Settings · server page with validation and refill

```tsx
import { Button, Field, Form, Select, Switch } from "@lumiose/ui";
import { actionData, fail, Title, type ActionContext } from "lumiose";
export const actions = {
  async save(ctx: ActionContext) {
    const values = await ctx.formData();
    return fail(400, { errors: { region: "That region is full." }, values });
  }
};
export default function Settings() {
  const result = actionData<typeof actions>();
  return <><Title>Settings</Title><h1>Settings</h1>
    <Form method="post" action="?/save" values={result?.values} errors={result?.errors}>
      <Field.Root name="region" class="lu-field">
        <Field.Label>Data region</Field.Label>
        <Select.Root class="lu-select" defaultValue="eu" required>
          <Select.Item value="eu">Europe</Select.Item>
          <Select.Item value="us">USA</Select.Item>
        </Select.Root>
        <Field.Description>Applies to new files.</Field.Description>
        <Field.Error />
      </Field.Root>
      <Field.Root name="alerts" class="lu-field">
        <Field.Label>Send alerts</Field.Label>
        <Switch.Root class="lu-switch" defaultChecked />
      </Field.Root>
      <Button type="submit" class="lu-button" data-variant="primary">Save</Button>
    </Form>
  </>;
}
```

I changed Europe to USA, unchecked the initially checked switch and submitted. The deliberate 400 rendered the region error, kept `us` and preserved unchecked state. The missing checkbox entry in FormData matters here. No island was needed. Field supplied names and generated associations. `values` is useful because plain defaults would otherwise repopulate the switch. Specify Button's submit type explicitly. On a real action, return only safe refill fields. Never echo sensitive form data just because the renderer skips password/file refill.

Friction came from needing five theme hooks in a simple form, remembering that Switch state is checked while Select uses value, and deciding between native controls and wrappers. A `class` on Field does not style Select or Switch automatically. The basic Select needed neither a custom Trigger nor a Select script. A developer coming from a headless popup library could waste time building both.

### Orders · menu, help popover and controlled tabs

`src/routes/records/page.stsx` renders `<Records client:load />`. This is the component in `src/islands/Records.tsx`.

```tsx
import { Menu, Popover, Toolbar } from "@lumiose/ui";
import { Tabs } from "@lumiose/ui/tabs";
import { signal } from "lumiose";
export function Records() {
  const tab = signal("all");
  return <>
    <Toolbar.Root class="lu-toolbar" aria-label="Orders">
      <Toolbar.Input type="search" aria-label="Filter" placeholder="Filter" class="lu-input" />
      <Menu.Root>
        <Menu.Trigger class="lu-button">View</Menu.Trigger>
        <Menu.Popup class="lu-menu">
          <Menu.Item onClick={() => tab.set("open")}>Show open</Menu.Item>
          <Menu.LinkItem href="/settings">Settings</Menu.LinkItem>
        </Menu.Popup>
      </Menu.Root>
      <Popover.Root>
        <Popover.Trigger class="lu-button">Help</Popover.Trigger>
        <Popover.Popup class="lu-popover"><Popover.Title>Filters</Popover.Title>
          <Popover.Description>Search by order number.</Popover.Description>
        </Popover.Popup>
      </Popover.Root>
    </Toolbar.Root>
    <Tabs.Root class="lu-tabs" bind:value={tab}>
      <Tabs.List aria-label="Status">
        <Tabs.Tab value="all">All</Tabs.Tab><Tabs.Tab value="open">Open</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="all">12 orders</Tabs.Panel>
      <Tabs.Panel value="open">3 orders</Tabs.Panel>
    </Tabs.Root><output>{tab()}</output>
  </>;
}
```

Opening View by keyboard and choosing Show open updated the selected tab and output to `open` and returned focus to View. Help opened separately. Search is a focusable example control, with no business filtering implemented. Menu and Popover keep their own open state. The one island is needed for the action to write the same signal as Tabs. `bind:value={tab}` takes the signal itself. The explicit equivalent passes `value={tab()}` and writes the next value through `onValueChange`. A value prop alone is not a two-way contract.

The menu action is `onClick`, Command has `onSelect`, Tabs uses a string `value` and Steps a numeric `index`. Dialog/Popover use open and Toggle uses pressed. A menu button gets `lu-button`, the menu look belongs to Popup, Toolbar and Tabs take their own classes on Root. The agent needs a part map even with the theme imported. Native `:popover-open`, `dialog[open]`, `[aria-selected="true"]` and `[data-highlighted]` are useful low-specificity state hooks but have different owners. The CSS-only recipe for a button group would not supply this toolbar's focus handling.

The boundary failure was easy to trigger separately. `<Slot client:load><Tabs.Tab value="orders">Orders</Tabs.Tab></Slot>` fails if Slot renders Tabs.Root around children. The page evaluates its JSX slot in a different context. Pass order records across the boundary and create the complete compound widget on one side. Moving a `lu-*` tag to a div would change none of this.

### Invite · native modal with a form

```tsx
import { Dialog, Field, Form, Button } from "@lumiose/ui";
import { Title } from "lumiose";
export default function Invite() {
  return <><Title>Team</Title><h1>Team</h1><Dialog.Root>
    <Dialog.Trigger class="lu-button">Invite</Dialog.Trigger>
    <Dialog.Popup class="lu-dialog">
      <Dialog.Title>Invite teammate</Dialog.Title>
      <Form method="dialog">
        <Field.Root name="email" class="lu-field">
          <Field.Label>Work email</Field.Label>
          <Field.Control id="invite-email" class="lu-input" type="email" required />
          <Field.Error />
        </Field.Root>
        <Dialog.Close class="lu-button">Cancel</Dialog.Close>
        <Button type="submit" class="lu-button" data-variant="primary" value="invite">Confirm</Button>
      </Form>
    </Dialog.Popup>
  </Dialog.Root></>;
}
```

This is the actual failing variant. **Delete `id="invite-email"` to use the generated association.** The modal opened in the browser with app scripts blocked. With scripts enabled the Escape path returned focus to the trigger. Native `method="dialog"` here exercises local confirmation and dismissal, with no network invite. The trigger, popup and close affordance all require separate classes. The Title supplies the accessible dialog name. A custom id on the field seemed harmless and typechecked, which made the disconnected label especially easy to ship.

### Types, errors and agent workflow

I checked the scratch TSX with the workspace TypeScript compiler and inserted deliberate mistakes. The seven expected diagnostics are preserved in `diagnostics.txt`. It rejected `Button variant`, `Dialog.Root defaultOpen`, `Dialog.Portal`, `Select.Root multiple`, a missing Tabs.Tab value and `Switch.Root defaultValue`, plus the missing root FormValues export. Part-name completion and required-value checks are useful. Long intersections such as `IslandProps` and `ComponentBindings` obscure the small fix. Types cannot infer ancestry, a missed class, an unmanaged native event collision or a broken id. I verified compilation and rendering of the server routes via the dev server, without a separate full shadow-TSX typecheck or an editor completion session.

For a new agent, `lumiose docs ui` and the installed `llms.txt` are usable starting points. The index is about 27 kB and the combined manual about 673 kB. Fetch a specific page, read the checked example and its Styling and Without JavaScript sections, then check types. The generated skill correctly shows both CSS layers, signals, the absence of portal machinery and dialog naming. It needs one small server screen, one complete island and the failure cases in findings 7, 8 and 13. Until fixed I would treat MCP as a search aid only. I did not run paid agent evals or test a separate agent's success rate.


## 5. Documentation accuracy

I used the TypeScript compiler API against `src/index.ts` to expand 282 exported `*Props` declarations, including inherited native props. I compared those with 552 catalog rows parsed from 57 component pages, then checked the relevant Markdown, rendering and handlers directly. The table distinguishes a page mismatch from a parser-only problem. Grouped native attributes, `bind:` shorthand, conceptual rows and callbacks need human interpretation. Counts of unmatched text are not counts of bugs. “Matches” covers the named checks, without implying every combination or version was tested.

| Component | Source and page checks | Result |
| --- | --- | --- |
| Button | `docs/button.md:26–33`, `src/button/button.tsx:7–14,26–38` | The type is a button/submit/reset union, wider `string` in docs. Default button and focusable-disabled behavior are distinguished. The vital warning that a focusable disabled submitter still acts without JS is buried at lines 84–91. No variant prop |
| Form | `docs/form.md` API, `src/form/form.tsx:13–47`, `src/field/context.ts:9–19` | FormData refill, action errors and default submit validation matched. The values type also accepts null or undefined entries and readonly arrays, omitted in the short table at line 29. FormErrors is only `object`, much weaker than the documented shape. FormValues absent from root |
| Field | `docs/field.md:26–29,50,60,226–247`, `src/field/field.tsx:53–60,456,506` | The table omits Promise and undefined results accepted by validate, even though prose mentions promises. Error.match excludes `valid`. Label and first-invalid focus promises fail in findings 1–2 |
| Input | `docs/input.md:32–35`, `src/input/input.tsx:57–67` | The page's explicit-id precedence matches the code but contradicts the overview. Native input listener pass-through fails |
| Select | `docs/select.md:45–62,214–239`, `src/select/select.tsx:2–3,127–185` | Single-value native select, option values, label-only script and no-JS submission match. Safari 26 in page vs 27 in source comment. Custom Field id and change listener fail |
| Switch | `docs/switch.md` API and Styling, `src/switch/switch.tsx:22–79` | Native checkbox with switch role, checked/defaultChecked and submitted value match. Native change listener caveat. Form refill preserved false |
| Dialog | `docs/dialog.md:51–62,147,241–256`, `src/dialog/dialog.tsx:147–154` | Native dialog, Popup class, open/onOpenChange and no Portal match. No defaultOpen. Native toggle pass-through fails. Invoker fallback depends on JS in older engines |
| Popover | `docs/popover.md:77–96,259–275`, `src/placement/place.ts:15–36` | Checked, matches default native surface, modal distinction and placement ownership. Support for every anchor subfeature is unverified |
| Menu | `docs/menu.md:85,141–151,306,350–358`, `src/menu/menu.tsx:101`, `src/menu/menu.script.ts:343–425` | A successful action returned focus. TS onClick inherits PointerEvent, broader MouseEvent in docs. Position on Popup and no Portal are intentional |
| Menubar | `docs/menubar.md:168–181`, `src/menubar/menubar.tsx:2–24,56`, `src/menubar/menubar.script.ts:141–169` | Checked, matches menubar role, nested Menu trigger roles, direction-aware traversal and pre-upgrade trigger tab stops |
| NavigationMenu | `docs/navigation-menu.md:33,181,232–251`, `src/navigation-menu/navigation-menu.script.ts:341–347` | Checked, matches nav with links, nested div, disclosure triggers, orientation and RTL. A navigation disclosure differs from a command menubar |
| Tabs | `docs/tabs.md:14–33,42–66,233–238`, `src/tabs/tabs.tsx:265–279`, `src/tabs/tabs.script.ts:210–213` | Anatomy omits required string values. Line 32 says the browser can switch before scripts load. Lines 235–237 correctly say switching needs the script. Add the hidden validation risk. MCP misreads the applicability column |
| Toolbar | `docs/toolbar.md:28–57,104–120`, `src/toolbar/toolbar.script.ts:24–109` | Input type surface exceeds the keyboard and disabled promises. MCP moves focusableWhenDisabled to Root |
| Combobox | `docs/combobox.md:85,425–433`, `src/combobox/combobox.tsx:343–363,468,517` | The no-JS warning is unusually clear. No selected form value without upgrade. Document grid popup semantics and correct MCP placement ownership |
| Autocomplete | `docs/autocomplete.md:38–41,57–66,123`, `src/autocomplete/autocomplete.tsx:47,93,184–214` | Free-text submission through the input and styling via lu-combobox match. Grouped parts and controlled props disappear from MCP |
| InlineAutocomplete | `docs/inline-autocomplete.md` Anatomy, `src/inline-autocomplete/inline-autocomplete.tsx:281–290` | The documented textarea reflects the implementation but the role is invalid. Add a multiline keyboard and AT example |
| Command | `docs/command.md:38–48,60–79,335,364–369`, `src/command/command.tsx:449,483–499` | Item requires a value, LinkItem can derive it from href. Disabled and keyboard promises require upgrade. Native link fallback and grid semantics need qualification |
| Slider | `docs/slider.md` range and keyboard sections, `src/slider/slider.tsx:340–355`, `src/slider/slider.script.ts:244–293` | Collision and movement use different effective bounds from the announced ranges. Horizontal keys honor direction |
| AngleSlider | `docs/angle-slider.md:176–195`, `src/angle-slider/format.ts:43–61` | Step-dependent maximum and invalid initial value in finding 11. The fixed 359 example describes only the default grid |
| Splitter | `docs/splitter.md:92–115`, `src/splitter/splitter.script.ts:625–803` | Arrow, collapse/restore and extreme keys matched the fixture. Add a tap-only resize path and a pane-naming example |
| OTPField | `docs/otp-field.md:40–54,124–144`, `src/otp-field/otp-field.tsx:205–268,293–301` | Checked, matches one editable input, decorative hidden slots, data-filled and complete/invalid callbacks. MCP drops grouped native props. Mobile OTP autofill unverified |
| NumberField | `docs/number-field.md:30–31,42–58,71,163`, `src/number-field/number-field.tsx:262–285,332,368–385` | Nullable value and commit callbacks match. Grouped constraints are lost in MCP. The docs correctly ask authors to localize stepper labels |
| DateField | `docs/date-field.md:161–179`, `src/date-field/date-field.tsx:153` | CSP test matched visible native date/time inputs and hidden triggers before upgrade. Field association breaks on custom id. Picker UI per engine unverified |
| ColorField | `docs/color-field.md:46,199`, `src/color-field/color-field.tsx:68–69,198,273–305` | `required` has no useful native missing-value behavior. Field id issue applies here too |
| Progress | `docs/progress.md:57,124,153`, `src/progress/progress.tsx:43,117` | Value render callback documents a number. The declaration allows null although the implementation bypasses the callback for indeterminate value. Align type and call site |
| Steps | `docs/steps.md:64–68,202–227`, `src/steps/steps.tsx:345–410` | Current and completed semantics vary by anatomy before upgrade. MCP invents a Root index of type “both” |
| Marquee | `docs/marquee.md:179–192`, `src/marquee/marquee.css:140–224` | Static scrolling and reduced-motion branches exist. Focus pause alone does not ensure visibility. Required Edge.side and Toggle labels are hard to recover from the tool |
| Toast | `docs/toast.md:31–40,224,291–306`, `src/toast/toast.tsx:302,334` | Region, status/alert and no-script persistent notices match. Actual speech is unverified. Separate manager methods from JSX properties in MCP |
| VirtualList, VirtualGrid, VirtualTable | `docs/virtual-list.md:112–127`, `docs/virtual-grid.md:180–191`, `docs/virtual-table.md:131–141`, `src/virtualizer/virtual.tsx:199–248,353–464,522–555` | Checked list/table markup, row and column indexes, initial window and focus-pinning distinction. Default initial count zero makes server content opt-in. Avoid promising focus never drops across record removal |


## 6. Other things worth reviewing next

1. **Test compositions and failure states first.** Start with Field plus custom ids, required fields in Tabs/Steps, disabled links before upgrade, toolbar editors, interactive moving content and grid pickers. Run the keyboard path before and after upgrade and across SSR navigation and island updates. Test a real failed action with multiple fields, arrays, manually controlled values and repeated errors. `src/form/form.tsx:17–31` documents controlled values taking precedence and password/file exclusions. I verified the single Select and unchecked Switch refill, not all adapters.
2. **Publish a small consumer testing recipe.** The internal kit at `examples/ui-e2e/e2e/a11y.ts:7–36,90–112` covers tagged axe checks and custom geometry. Its sampled target selector omits select and textarea and misses some custom controls. Add role/name, active-element, visible-focus, reachability, disabled behavior and FormData assertions. Include at least one best-practice ARIA pass. No exported `@lumiose/ui/test` entry exists. `packages/ui/scripts/build.ts:1–16` excludes test helpers. A public Playwright recipe or optional test-only package could help consumers without adding a browser dependency to the main product.
3. **Set expectations for parity.** `docs/README.md:5–7` describes Base UI parity as a goal. Decision-62 adopts part names with explicit departures and decision-92 adds Ark-inspired patterns. No polymorphic render/nativeButton, no Dialog.Portal or Positioner, no separate Backdrop, single native Select, and a status/alert Toast are significant for migrations. Provide an indexed differences table by component, including controlled names, render target and unavailable parts. I assessed the project's stated comparison, without a separate version-by-version external Base UI audit.
4. **Separate cost categories.** In development Settings requested field, checkbox and button scripts without an island loader. Records requested the loader plus toolbar, button, menu, popover and tabs. A basic Select added no script. This is evidence for demand-driven loading in those screens only. `packages/ui/scripts/size.ts:1–15` distinguishes shared client scripts, island component code and CSS and excludes the framework runtime. Docs quote approximately 1.2 kB Brotli for Tabs, 4.4 kB for Menu and another 1.1 kB for Menubar. Do not sum unrelated rows into a page budget. The default theme source alone is 187,997 bytes unminified. No production transfer size was measured. Check actual feature bundles, nested dependencies and the cost of importing the whole theme when considering architecture changes.
5. **Keep the override model and check the package users receive.** `src/themes/default.css:118–146` orders lu.core then lu.theme, turns on light/dark color schemes and defines light-dark token pairs. Unlayered author CSS wins for normal declarations. `:root` token overrides and scoped color-scheme are straightforward. Test app resets, subtree dark mode, custom focus colors, reduced motion and Windows forced colors. `src/themes/default.css:4331–4350,5470–5479,5630–5637` has guarded transitions and forced-color rules. A packed unclassed control can fail target spacing even when its themed version passes. Keep styling guidance next to the accessibility promise.
6. **Nit, verified packaging defect.** Literal merge markers surround the Steps and Marquee entries in the opening comment at `src/themes/default.css:110–116`. They do not break CSS, but source copying preserves them. Remove the markers and check the package payload for conflicts. `packages/ui/package.json:11–21` marks CSS and scripts as side effects. I counted 99 export keys including 42 CSS entries, and found corresponding files in the local distribution mapping. This is TSX source intended for the Lumiose compiler. I did not rebuild, pack, install a fresh tarball or verify what npm currently serves.
7. **Document a capability matrix.** “Server-rendered”, “works without JS”, “works without an island” and “keeps a signal in sync” answer four questions. Native Select submits and DateField keeps its native picker. Dialog invokers and popovers require browser support, with Dialog scripting filling command and closedby gaps (`src/dialog/dialog.script.ts:6–24,98,225`). Anchor position fallback needs JS. No universal popover polyfill was evident. Unsupported `@starting-style` or discrete transitions should cost animation only. Menu triggers can work before full menu navigation does. Tabs cannot change panels, Combobox cannot submit a selection, Toast close needs enhancement and virtual views show only their initial slice. Put this matrix in the CLI and skill as well as Installation. Separate verified browser versions from intended minimums.

### What I actually checked

- I built and served the scratch application on port 5182, exercised it in Chromium 152 and stopped the server and closed my preview. The three screens were Settings, Orders and Invite. I added focused routes for ids, events, disabled controls, hidden panels, angle arithmetic and island misplacement.
- I ran axe-core 4.14.1 with wcag2a, wcag2aa, wcag21a, wcag21aa and wcag22aa in same-origin 1000 × 750 frames. All 26 initial states returned zero tagged violations. These were the three screens and Combobox, Select, Menu, Menubar, NavigationMenu, Tabs, Toolbar, Slider, AngleSlider, Splitter, OTPField, NumberField, DateField, ColorField, Toast, Command, Marquee, Steps, Virtualizer, virtual pickers, Dialog, InlineAutocomplete and FileUpload. The open Records menu also passed. Opening Invite exposed finding 1. The targeted role rule in finding 9 was separate.
- A 320 CSS pixel dark color-scheme sample of 15 screens had no horizontal page overflow or settled tagged violations. Steps produced a transient contrast warning during a transition that cleared when settled. This does not certify contrast throughout motion. The compact unthemed probe also exposed a target-size warning for a switch between neighboring controls. I did not count that as a default theme failure.
- I used actual browser key input where available, DOM clicks and focus, and dispatched keydown events for controlled paths. Synthetic events test handler effects, not every native default action. To test pre-upgrade HTML I blocked scripts by CSP in the frame and checked that elements remained undefined and CSS loaded. That differs from a browser launched with JavaScript disabled, particularly for noscript. I traced direction handling in `src/menubar/menubar.script.ts:141–169`, `src/navigation-menu/navigation-menu.script.ts:341–347`, `src/tabs/tabs.script.ts:210–213` and `src/slider/slider.script.ts:269–293`. I did not perform a full RTL, forced-color, text-spacing, reduced-motion or manual keyboard matrix.
- I did not test Firefox, Safari, physical touch, real mobile pickers, a screen reader or real OTP autofill. There was no benchmark, full project test run, release, tracked edit, commit or backlog change from this review. Other workspace changes were left alone. All scores reflect the inspected snapshot and the checks above.

### Local evidence

The [Settings route](astra-app/src/routes/settings/page.stsx), [Orders island](astra-app/src/islands/Records.tsx), [Invite route](astra-app/src/routes/invite/page.stsx), [event and hidden-field probes](astra-app/src/islands/Cases.tsx), [keyboard probe](astra-app/src/routes/probe/page.stsx), [disabled and numeric probes](astra-app/src/routes/math/page.stsx) and [boundary failure](astra-app/src/routes/boundary/page.stsx) are in the scratch app. The [MCP request script](astra-app/catalog.mjs), [captured response](astra-app/catalog.json), [type comparison](astra-app/compare.mjs), [intentional type errors](astra-app/IntentionalErrors.tsx) and [diagnostics](astra-app/diagnostics.txt) are beside them. I moved the deliberately invalid file out of src after collecting the diagnostics.
