# Changelog

@lumiose/ui has its own versions, outside the lockstep version of the other Lumiose packages.

## 0.5.0 (2027-01-01)

### Features

- **ui:** default Angle Slider to a ring with centred content (TASK-736) (e4a8faa4)
- **ui:** ship the M20 theme editor, reusable blocks and installers (TASK-712) (a9bd1ee0)

### Fixes

- **ui:** give Context Menu examples named trigger areas (TASK-739) (53b0b766)
- **ui:** preserve theme drafts and validate preset contrast (TASK-732) (5cf00eb0)
- **ui:** preserve keyboard access and native field geometry (TASK-731) (33819a80)
- **ui:** align popup borders, scale shadows and improve editor accessibility (TASK-730) (39515266)
- **ui:** separate base and primary colors and round theme pickers (TASK-729) (77c20404)

## 0.4.0 (2027-01-01)

### Breaking changes

- **ui:** Editable onEditChange → onEditingChange, onValueCommit → onValueCommitted, editchange → editingchange, valuecommit → valuecommitted, EditableEditChangeDetail → EditableEditingChangeDetail, data-placeholder-shown → data-placeholder, Command loop → loopFocus and closeOnSelect → closeOnClick, Combobox getItemLabel → itemToStringLabel, Steps data-state → data-complete/data-current/data-incomplete, lu-table data-state="selected" → data-selected (TASK-665) (5ca4d820)

### Features

- **ui:** themed wrappers for every component and create-lumiose --ui (TASK-663) (67ef7f3f)
- **ui:** themed Card, Badge, Kbd, ButtonGroup, Label, Table and Skeleton (TASK-663.1, TASK-663.1.1) (e3c05a87)
- **ui:** export typed element classes and event maps from @lumiose/ui/elements (TASK-696) (7a3debd8)
- **ui:** lu-* tags leave JSX autocomplete; @lumiose/ui/elements types them, and a How it works page (TASK-664) (615265e4)
- **ui:** @lumiose/ui/testing, experimental Playwright helpers for apps (TASK-676) (6dce1f05)
- **ui:** built-in labels default to the page's language (TASK-675) (3cdb1365)
- **ui:** Marquee pauses on click or tap and keeps a focused link in view (TASK-662) (0a912e06)
- **ui:** generate and check the component catalog from TypeScript exports (TASK-653) (fbaa39c8)
- **ui:** add icons and stacked buttons options to NumberField (3280db77)
- **ui:** add Marquee accessible infinite-scroll primitive (TASK-649) (83ae1bc6)
- **ui:** add Steps horizontal and vertical stepper primitive (TASK-650) (f7d1c4a7)
- **ui:** add Editable inline text editing primitive (TASK-648) (de9e39aa)
- **ui:** add AngleSlider rotary angle dial primitive (TASK-647) (e2ceb253)
- **ui:** add ColorField cross-browser native color swatch primitive (TASK-645) (e61e3dee)
- **ui:** add Clipboard primitive with value and target copy support (TASK-644) (3133f11f)
- **ui:** add DateField native date, datetime-local, and time primitive (TASK-646) (176d5146)
- **ui:** extend Progress with circular SVG ring parts (TASK-643) (a76fe733)
- **ui:** consolidate --lu-icon-* tokens and add M18 icons and locale labels (TASK-642) (563d0bff)

### Fixes

- **ui:** Combobox restores selections on WebKit back navigation and hydrates an empty chip list (TASK-685, TASK-699) (ae3d5d95)
- **ui:** FileUpload fits narrow Firefox forms; Badge and disabled PasswordField hold up in forced colours and Linux Chromium (TASK-695, TASK-663.1) (b44fa454)
- **ui:** keep a focused Marquee link in view in WebKit (9a54a7bc)
- **ui:** keep chained listeners stable across prop updates (TASK-692) (7134fc2b)
- **ui:** FileUpload, Avatar and ScrollArea look the same before the script loads (TASK-695) (5a266ed3)
- **ui:** virtual components render their first window and reserve their size on the server (TASK-695) (bdf5d0a7)
- **ui:** Combobox renders its selection and OTP Field its slots before the script loads (TASK-685, TASK-695) (7c18eed4)
- **ui:** components look the same with and without JavaScript, checked on every fixture (TASK-695) (94e7490d)
- **ui:** account for CSS zoom when WebKit places popups without currentCSSZoom (TASK-686) (465e1026)
- **ui:** parts that drop element props keep their typed on: handlers (TASK-681) (72d76d75)
- **ui:** generated-id parts reject id, lu-field and lu-input-group are elements, footers aren't landmarks, Splitter handles are named (TASK-681, TASK-682, TASK-684, TASK-677) (723ad475)
- **ui:** Steps renders its progress on the server and keeps focus; Slider and AngleSlider report what they can reach (TASK-678, TASK-680) (3066a185)
- **ui:** Editable has one tab stop per action and a named preview; the theme paints the page (TASK-660, TASK-670) (9ddf81c5)
- **ui:** reveal panels before focusing the first invalid field (TASK-657) (08192d66)
- **ui:** reconnect pending Field controls and preserve native labels and radio validation (TASK-651) (7a031a75)
- **ui:** align picker roles and preserve multiline suggestions (TASK-661) (83e8a583)
- **ui:** preserve native Command link behavior before upgrade (TASK-659) (aaaf7fd4)
- **ui:** keep Toolbar commands reachable and guard disabled inputs (TASK-658) (13ec6618)
- **ui:** let a cancelled toast close be asked again (TASK-652) (3c7cbbbd)
- **ui:** honour a cancelled press in a ToggleGroup, all or nothing (TASK-652) (1433dac6)
- **ui:** keep `this` and both errors in chained handlers (TASK-652) (aaf7bbdf)
- **ui:** export FormValues from the package root (TASK-669) (9e35327c)
- **ui:** run callers' native handlers with the parts' own (TASK-652) (cb490ba9)
- **ui:** connect Field labels and errors to the control id (TASK-651) (c8cdf161)
- **ui:** Base UI 1.10 parity fixes for Combobox, Popover, Dialog, Drawer, Toast, and Tabs (#27) (ae14417b)
- **ui:** give stacked NumberField buttons 24px targets (8c0276f4)
- **ui:** remove leftover conflict markers in default.css header comment (efd3797c)
- **ui:** open the next DateField picker in Safari after closing one (f0e6a3d3)
- **ui:** stop a DateField trigger from leaving Safari's picker stuck (034e498f)
- **ui:** show the DateField trigger in Safari again (3948c9d9)
- **ui:** place submenus beside their trigger on a scrolled page in Safari (1e2012d1)
- **ui:** focus the DateField input before opening its picker (3fdcbb65)
- **ui:** show one DateField picker button in Firefox (cad7cb66)
- **ui:** give Firefox's classic Select the same padding and chevron as Chrome's (838fee7c)
- **ui:** keep a finished Marquee loop finished when hydration re-sets its count (a6018e6e)
- **ui:** render Clipboard's live region on the server so islands hydrate (99e30114)
- **ui:** keep a copy-only Clipboard from shrinking below its trigger (4d5e15f8)

## 0.3.0 (2026-12-29)

### Features

- **ui:** Base UI parity fixes, limit/loopFocus props, and component docs (#24) (76a52e89)
- **ui:** support virtualized option lists and grids in pickers (TASK-639) (4e397d8e)
- **ui:** add modular Command primitive (TASK-634) (fcc84bc9)
- **ui:** add PasswordField primitive with visibility toggle (TASK-633) (2e04ae15)
- **ui:** add InlineAutocomplete primitive for inline text triggers (TASK-636) (089aaaba)
- **ui:** add FileUpload dropzone and file picker primitive (TASK-635) (74928c43)
- **ui:** add stick-to-bottom mode and JumpToBottom to ScrollArea (TASK-638) (2ded9352)
- **ui:** add Splitter primitive for resizable and collapsible panels (TASK-637) (876c5f0a)
- **ui:** add Breadcrumb and Pagination navigation primitives (TASK-631) (5c7e06d5)
- **ui:** add InputGroup primitive for single-frame controls (TASK-630) (312ad4fd)
- **ui:** add theme-only CSS classes and theming specimens (TASK-628) (6bf0b4fc)
- **ui:** add Textarea primitive with Field/Form integration and autoResize (TASK-629) (45713c7c)
- **ui:** add Alert and Spinner feedback primitives (TASK-632) (64c39bde)
- **ui:** unify default theme icons with shared SVG mask tokens (06022684)
- **ui:** the default theme is plain black and white, square, with one overridable accent (TASK-613) (000d6efa)

### Fixes

- **ui:** fix ten Base UI 1.10 parity and a11y bugs (#19) (2704bc58)
- **ui:** scroll pickers to the selected item when opening (5e2f348a)
- **ui:** fix VirtualGrid picker cell layout, centering, and selection frame (6386a0a3)
- **ui:** remove JumpToBottom shadow and guard disabled fallback (TASK-638) (4dec540f)
- **ui:** polish default theme controls, demo layouts, and Radio Group label (80b7ae84)
- **ui:** Base UI 1.10 parity fixes (#13) (dcd111a9)
- **ui:** one frame per control in the default theme (TASK-619) (058cb1d3)
- **ui:** icon glyphs in the default theme are CSS escapes, so a stylesheet read in the wrong encoding still shows them (09e45320)

## 0.2.0 (2026-10-24)

### Features

- **ui:** VirtualList, VirtualGrid and VirtualTable on createVirtualizer (TASK-565) (13a09ab8)
- **ui:** createVirtualizer prototype, a headless virtualizer for lists, tables and grids (TASK-565) (49914839)

### Fixes

- **ui:** VirtualGrid places a cell's column with left, as a CSS grid lays it out (TASK-565) (52b3501f)

## 0.1.3 (2026-10-24)

### Fixes

- **ui:** a Select.Item label that appears later loads the label script (TASK-552) (5e6f1868)
- **ui:** parts outside their Root point at an island in between, and the docs explain slots (TASK-550) (cde6a9b6)

## 0.1.2 (2026-10-23)

### Fixes

- **ui:** Select's picker shows labelled items' content (TASK-537) (6fc06a11)
- **ui:** run the components' listeners and callbacks inside batch() (TASK-540) (dadcf620)
- **ui:** a controlled ToggleGroup shows its value again; an equal value does nothing (TASK-538, TASK-539) (884d1791)

### Performance

- **ui:** only hover triggers load Popover's hover timing; sizes as a build ships (TASK-541) (1505dcbd)

## 0.1.1 (2026-10-23)

No user-facing changes.

## 0.1.0 (2026-10-23)

### Features

- **ui:** the arrow keys reach a Combobox's chips; Backspace and Delete remove the focused one (TASK-461) (6b95a067)
- **ui:** Escape on a closed Combobox clears it, as Base UI's (TASK-465) (03b9b84d)
- **ui:** Form values refill the controls after a failed action (TASK-430) (5bb052f9)
- **ui:** OTP normalizeValue, toolbar tab stops for Menu and Popover triggers; Preview Card gaps recorded (TASK-413) (b15deb3d)
- **ui:** Number Field smallStep and snapOnStep, Autocomplete highlight, submit and limit, Popover trap-focus and a safe triangle (TASK-410) (07ef1234)
- **ui:** Slider swap collision, thumbAlignment, a range group, the track on the thumbs' centres (TASK-408) (343ae901)
- **ui:** async Field validate, Field.Validity and uncheckedValue (TASK-405) (414e7326)
- **ui:** Tabs.Indicator, placed by CSS anchor positioning before the script and slid by it (TASK-395) (5d556f60)
- **ui:** Menubar and Navigation Menu (TASK-379, TASK-380) (e89cc8ce)
- **ui:** Scroll Area, custom scrollbars over native scrolling (TASK-384) (902e923d)
- **ui:** Toolbar, one tab stop across its items (TASK-383) (3d3cb200)
- **ui:** Preview Card, a hover and focus card on a link, on Popover's hover module (TASK-381) (5b4075aa)
- **ui:** OTP Field, one native input under visual slots (TASK-376) (e192545a)
- **ui:** Separator and Avatar (TASK-374) (b1f87f00)
- **ui:** Popover opens on hover, and a modal variant (TASK-394) (a99e71ba)
- **ui:** Autocomplete, free text with suggestions on the Combobox element (TASK-377, TASK-404) (34d29559)
- **ui:** Combobox inside a Field takes the field's id, name and ARIA wiring (TASK-404) (83dc0d19)
- **ui:** Number Field, native number input or formatted spinbutton (TASK-375) (546267d3)
- **ui:** Context Menu and Drawer (TASK-378, TASK-382) (0e407962)
- **ui:** Button, Toggle, ToggleGroup, Progress, Meter and Slider (TASK-364, TASK-369, TASK-372, TASK-373) (bc8f6f3d)
- **ui:** Collapsible, Accordion and Toast (TASK-370, TASK-371) (a1424165)
- **ui:** Field, Fieldset, Form, Input, Checkbox, CheckboxGroup, RadioGroup and Switch (TASK-365 to TASK-368) (084666fe)
- **ui:** Combobox and Select (TASK-358) (ff9f5287)
- **ui:** shared placement of anchored popups (TASK-356) (5a95f4a9)
- **ui:** Tabs with the APG state in server HTML and a lu-tabs element (TASK-359) (ff4c00c7)
- **ui:** Menu theme, docs page and e2e (TASK-357) (28a496a9)
- **ui:** Popover and Tooltip on native popovers and CSS anchor positioning (TASK-356) (39623eb1)
- **ui:** Menu with the lu-menu client script (TASK-357) (b48c6f75)
- **ui:** Dialog loads its client script through ?client (TASK-355) (6f4d1563)
- **ui:** Dialog's client script closes the native dialog's gaps; bind:open (TASK-355) (caa1c213)
- **ui:** opt-in default theme; Dialog references only rendered parts (TASK-353, TASK-355) (ba74e8df)
- **ui:** Dialog and alert dialog on the native dialog, no JavaScript (TASK-355) (8d1dca5d)
- **ui:** scaffold @lumiose/ui, unstyled, with per-component exports and size report (TASK-353) (0ecfb831)

### Fixes

- **ui:** the modal scroll lock reserves a gutter only where the page overflows (TASK-507) (01347c9e)
- **ui:** Combobox.List's placement, Popover.Trigger's hover settings and NumberField.Input's limits follow their props (TASK-477) (c096eca4)
- **ui:** the anchor watcher finds its trigger under a strict CSP, and a Field's Error cancels the bubble only for problems it shows (TASK-475) (946a94e3)
- **ui:** the scripts read form members through the prototypes, wrap the form's methods once, and fall back from bad ids, validation types and Intl options; Tabs keeps to its own panels (TASK-473) (a39faaf4)
- **ui:** Form values never fill a password or hidden input in any type case (TASK-472 L1) (9116c801)
- **ui:** after a back navigation a Combobox keeps the restored choice and resets to the server's selection (TASK-460) (26ee247c)
- **ui:** a submit inside Field's validation debounce runs the waiting check, and a failing synchronous one blocks it (TASK-459) (272de042)
- **ui:** the parent checkbox counts every box, restores the user's selection, keeps disabled boxes and names its boxes (TASK-458) (914a4b82)
- **ui:** parts take a caller's id wherever nothing earlier points at them; the rest keep generated ids, documented (TASK-441 M39) (879b7d76)
- **ui:** an Escape that ends an input method's composition closes no layer or dialog (TASK-438 M21) (1da785ba)
- **ui:** toolbar text fields select their text when the arrows reach them and keep Shift+arrows; no-JS submenu Escape documented (TASK-452) (961499e6)
- **ui:** popovers hide while their trigger is scrolled away; dialogs focus their first tab stop in every engine; closedby and Drawer focus documented (TASK-453) (dc1a5ad0)
- **ui:** an outside invoker's toggle after focus left the combobox; Autocomplete's Enter test follows Base UI (TASK-454) (63d4f851)
- **ui:** Navigation Menu panels use the shared layer dismissal and keep open on the way to them (TASK-451) (60a04dad)
- **ui:** a disabled menu item keeps its focus ring; English defaults listed for localisation (TASK-455 L34, TASK-456 L37) (d0362481)
- **ui:** a soft-disabled Button keeps presses, Enter and Space from its handlers, not only clicks (TASK-450) (fb57b7d8)
- **ui:** Combobox and Select release-review Lows (TASK-454 L32, L33) (7921c6c2)
- **ui:** blocked slider moves report nothing, Home and End stop at a range's neighbour, Label and Value point at a Field's thumb (TASK-449) (4494d751)
- **ui:** Number Field wheel, stepper focus and bad input; OTP Field types over the slot (TASK-447, TASK-448) (8703c8fc)
- **ui:** without JavaScript an avatar with an image is named once (TASK-445) (a7330e87)
- **ui:** Scroll Area thumbs are 24px pointer targets in the default theme; the server tab stop is documented (TASK-444) (c8a9ec47)
- **ui:** toast timers pause on keyboard focus only, reversed swipes spring back, pinch-zoom stays, add() with an open id updates in place (TASK-442) (217d9562)
- **ui:** Field and Checkbox release-review Lows (TASK-446 L9, L10, L11, L13, L14) (df3a245f)
- **ui:** Collapsible and Accordion items report no open change when they render open (TASK-441 M40) (b03d7261)
- **ui:** Number Field and OTP Field release-review Mediums (TASK-440) (e99ba29c)
- **ui:** the default theme draws its state indicators in system colours under forced colours (TASK-441 M38) (dec08fa9)
- **ui:** roving tab stops survive item changes; toolbar items reachable without JS, disabled reaches triggers, vertical menus; nested context menus, Space on link items, one tab stop in Tabs, wheel over scrollbars (TASK-437) (cf7e6af8)
- **ui:** Drawer swipes start inside it; toasts never swipe a Drawer, return home, keep focus and clear the focused control (TASK-436 M5-M10) (492cbf12)
- **ui:** closing layers close what is inside; Popover closes on focus-out, keeps focus after hover, traps real tab stops (TASK-436 M1-M4) (7a6ef210)
- **ui:** a nested Navigation Menu keeps its parent open; closeOnClick closes every level (TASK-433) (5a7ea5f5)
- **ui:** Combobox blur, autofill, IME, Status and pre-upgrade fixes (TASK-438 M19, M20, M21, M22, M24) (3513267f)
- **ui:** Preview Card returns focus to its link when it closes with focus inside (TASK-434) (ed6e4dda)
- **ui:** size anchored popups to the room beside their trigger (TASK-428) (18483fd1)
- **ui:** Field's script acts on submit attempts only and focuses the first error (TASK-439 M27, M28, M29) (8f4930cb)
- **ui:** a Checkbox Group or Radio Group in a Field is named by the Label and wired as one (TASK-439 M25, M26) (690cc48c)
- **ui:** disabled fieldsets stop Slider and Number Field scripts; Field.Error and Slider.Value are not live regions (TASK-439 M30, M31) (8c92afa4)
- **ui:** OTP Field cleans, completes and submits only a committed IME composition (TASK-432) (d292e647)
- **ui:** Combobox puts aria-required on its input (TASK-431) (13ade339)
- **ui:** bound values follow a native form reset (TASK-435) (59122160)
- **ui:** one Escape closes one layer, also when layers open without user activation (TASK-427) (c832272f)
- **ui:** Field shows a form action's error again when it repeats (TASK-429) (4318986f)
- **ui:** hide Select's trigger where customizable select is missing (TASK-419) (2a3eff59)
- **ui:** Slider runs its arrow keys, mirrored right to left, the same in WebKit (TASK-418) (7e658932)
- **ui:** OTP Field types over in WebKit, whose beforeinput has no data in a full field (TASK-417) (ec94b147)
- **ui:** Number Field leaves the text being typed alone, so it commits on blur everywhere (TASK-416) (9f596ada)
- **ui:** batch 8's tests in Firefox and WebKit: Error text after a reset, Slider swap focus, Radio Group keys (TASK-424) (4726c5ca)
- **ui:** right to left across @lumiose/ui, with an RTL e2e case per component (TASK-385) (67b4485e)
- **ui:** lint in Preview Card's script and the hover module (TASK-381) (87be42f5)
- **ui:** Slider thumbs over the track for the pointer, presses mapped like native thumbs, reset resyncs; indeterminate Progress in islands (TASK-372, TASK-373) (603e02a7)
- **ui:** no LUM2001 in Dialog.Popup and Menu groups (TASK-391) (8ba06582)
- **ui:** Menu ignores right-clicks outside; docs listed in the UI llms.txt (TASK-357) (d5891f0d)
- **ui:** leave the test helpers out of the published package; Popover, Tooltip and Tabs Done (TASK-356, TASK-359) (a96042c6)
- **ui:** default theme meets WCAG 2.2 AA; ui-e2e runs axe with the WCAG tags (TASK-392) (912edadc)
