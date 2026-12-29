---
id: decision-92
title: >-
  @lumiose/ui M18 primitives: API shapes, native picker patterns, iconography,
  and accessibility contracts
date: '2026-12-29T08:02:13Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Following M17 (decision-91), M18 expands @lumiose/ui with Ark UI-inspired controls and workflows (circular Progress, AngleSlider, Clipboard, Editable, Marquee, horizontal and vertical Steps) plus cross-browser native picker wrappers (ColorField for <input type="color"> and DateField for <input type="date">, <input type="datetime-local">, and <input type="time">). Settling public names, compound anatomies, native-picker cross-browser mechanics, WCAG 2.2 AA accessibility contracts, and shared 16x16 SVG mask tokens upfront keeps implementation aligned with packages/ui/DESIGN.md, decision-62, and decision-90 without API drift or mobile/keyboard regressions.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User-approved plan, 2026-12-29 (naming follows existing @lumiose/ui conventions; remaining design defaults settled for cleanliness, web standards, accessibility, and developer ergonomics).

### Settled Decisions

1. **Naming & DateField mode:** Name the native picker wrappers `ColorField` (`@lumiose/ui/color-field`, `<lu-color-field>`, `.lu-color-field`) and `DateField` (`@lumiose/ui/date-field`, `<lu-date-field>`, `.lu-date-field`), matching existing `NumberField`, `OTPField`, and `PasswordField` and keeping `ColorPicker` / `DatePicker` unreserved for any future custom-popover pickers. `DateField` uses Mode A (visible, typeable native `<input>` + consistent custom `Trigger` button in a single outer frame, mirroring `PasswordField`) and supports `type?: "date" | "datetime-local" | "time" | "month" | "week"` (default `"date"`).
2. **`ColorField` scope:** Keep `ColorField` focused on the cross-browser native `<input type="color">` swatch trigger (`Root`, `Trigger`, `Swatch`, `Value`, plus native `list` / `presets` `<datalist>` and `alpha` / `colorspace` passthrough) rather than bundling a dual-control hex text input. Apps that also want manual hex typing compose `ColorField` with `<Input>` inside `<InputGroup.Root>`.
3. **Circular Progress implementation:** Extend existing `@lumiose/ui/progress` with SVG parts (`Progress.Circle`, `Progress.CircleTrack`, `Progress.CircleRange`) backed by a visually-hidden native `<progress>` inside `Progress.Circle` so `<Progress.Label for>` stays valid, zero-JS semantics remain native, centered `<Progress.Value>` avoids double-announcement, and theme authors get full SVG control (`stroke-linecap`, custom thickness/size, indeterminate arc animation, and native `forced-colors` support via `stroke: currentColor`).
4. **`Steps` indexing & parts:** Use 0-based `step` (`0..count`, where `step === count` shows `Steps.CompletedContent`) matching Ark UI and JS array indices, auto-derive `count` and item `index` when omitted, display 1-based numbers (`index + 1`) in `:empty` `Steps.Indicator`, use semantic `<ol role="list">` + `aria-current="step"` instead of forcing `role="tablist"`, include `Steps.Link` for multi-page routed steppers, and support both sidebar and nested-item vertical layouts.
5. **`Editable` defaults & multiline:** Default `activationMode` to `"click"` (click or `Enter`/`Space` on `Preview`, or clicking `EditTrigger`) while supporting `"dblclick"`, `"focus"`, and `"none"`. Include `Editable.Textarea` alongside `Editable.Input` (mirroring `InlineAutocomplete.Input` / `InlineAutocomplete.Textarea`), with IME-safe submit handling (`isComposing || keyCode === 229`).
6. **`Marquee` pause control:** Include `Marquee.Toggle` (keyboard-accessible pause/play button with localized `"Pause"`/`"Play"` labels and `:empty` `--lu-icon-pause`/`--lu-icon-play` masks) to meet WCAG 2.2.2 (Level A).
7. **`Clipboard` target & part naming:** Support optional `target` (element ID via Invoker Commands `command="--copy" commandfor="..."` with click fallback) alongside `value`/`defaultValue`, expose both `data-copied` and `data-failed` with an external `role="status"` live region, and use `*.Value` (`AngleSlider.Value`, `Clipboard.Value`, `ColorField.Value`) to match existing `Slider.Value`, `Progress.Value`, and `Meter.Value`.

---

## 1. Key Challenges & Architectural Rationale

### A. Native Date/Datetime trigger cannot safely copy the `<input type="color">` overlay trick

- **`<input type="color">`** is a **single tab stop** with no internal sub-segments. Stretching a transparent (`opacity: 0`) `<input type="color">` directly over a visual swatch works identically across Chrome, Firefox, macOS Safari, **and iOS Safari** without `showPicker()`: one tab stop, native label association, exact popover anchoring on the swatch, and native screen-reader announcement.
- **`<input type="date">`, `datetime-local`, and `time` are NOT single tab stops on desktop** — browsers expose **3–6 shadow-DOM tab stops** (`MM`, `DD`, `YYYY`, `HH`, `MM`, `AM/PM`, UA icon). Making the input `opacity: 0` on desktop causes invisible focus traps (pressing `Tab` 4–6 times on one trigger with no visible focus movement — a WCAG 2.4.7 failure), and clicking it on Firefox/Safari focuses a segment instead of opening the calendar. Meanwhile, **`input.showPicker()` is unsupported/restricted on iOS Safari** for date/time inputs.
- **UX caveat:** Hiding the segmented text input completely forces users entering distant dates (e.g. birth dates) to scroll decades in a calendar instead of typing `04/12/1987`.
- **Chosen design (Field + consistent trigger, mirroring `PasswordField`):** Keep the real `<input type="date" | "datetime-local" | "time">` visible and typeable inside a single outer frame, hide the inconsistent UA calendar icon via CSS (`::-webkit-calendar-picker-indicator`), and attach a crisp `Trigger` button (`--lu-icon-calendar` / `--lu-icon-clock`) that calls `showPicker()` wrapped in `try/catch` on desktop (on iOS/touch, tapping the visible input opens the native sheet directly; the trigger falls back gracefully without trapping focus).

### B. Naming the two native-picker primitives: `*Field` vs `*Picker`

`@lumiose/ui` already uses `*Field` for enhanced native inputs (`NumberField`, `OTPField`, `PasswordField`). Naming these **`ColorField`** and **`DateField`** fits that convention and keeps `ColorPicker` / `DatePicker` unreserved if Lumiose ever ships full custom-popover spectrum or calendar pickers later.

### C. Extend existing `Progress` instead of adding a separate `ProgressCircular`

`packages/ui/src/progress/progress.tsx` already owns `value: number | null`, `min`, `max`, `format`, `locale`, `getAriaValueText`, and `--lu-value`. Adding circular parts to `Progress` (matching Ark UI’s `<Progress.Root>` anatomy) avoids duplicating the entire `Root`/`Label`/`Value` API.

Chosen implementation: SVG parts (`Progress.Circle`, `Progress.CircleTrack`, `Progress.CircleRange`) backed by a visually-hidden native `<progress>` inside `Progress.Circle` — matching Ark UI’s exact parts while keeping `<Progress.Label for>` native, zero-JS semantics intact, crisp 1x rendering, `stroke-linecap: round`, dashed tracks, easy indeterminate sweep, and natural `forced-colors` support via `stroke: currentColor`.

### D. Marquee needs an explicit Pause/Play control (`Marquee.Toggle`)

Ark UI omits a pause button. Under WCAG 2.2.2 (Level A), any auto-scrolling content lasting >5s needs a visible, keyboard-accessible pause/stop control — `prefers-reduced-motion` alone does not satisfy it.
- Adding an optional `Marquee.Toggle` (`<button type="button">` with localized `"Pause"`/`"Play"` labels, no `aria-pressed` when the label changes) makes WCAG 2.2 AA compliance effortless.
- Cloned loop tracks **must** carry both `aria-hidden="true"` and `inert` so neither screen readers nor `Tab` hit duplicates.
- Under `prefers-reduced-motion: reduce`, stop the animation, hide clones, and let the viewport scroll natively so no content is cut off.

### E. `Editable` default `activationMode`

Ark defaults to `activationMode="focus"`, which flips into an `<input>` simply by `Tab`bing past it (borderline WCAG 3.2.1 On Focus). Default to **`"click"`** (click or `Enter`/`Space` on `Preview`, or clicking `EditTrigger`), while still supporting `"focus"`, `"dblclick"`, and `"none"`.

### F. `Steps` semantics & indexing

- **ARIA:** Avoid forcing `role="tablist"` on `Steps.List`. Using a semantic `<ol role="list">` (for Safari `list-style: none` safety) and `aria-current="step"` on the active step (plus visually-hidden `"Completed"` state on finished steps) works cleanly for all three real-world uses: interactive client wizards (`Steps.Trigger`), multi-page routed wizards (`Steps.Link`), and non-interactive progress trackers.
- **Vertical layout:** Query `[data-content]` across the `<lu-steps>` subtree (not only direct children) so both vertical patterns work out of the box: sidebar list + side panel, and accordion-style `<Steps.Content>` nested directly inside `<Steps.Item>`.
- **Indexing:** 0-based `step` (`0..count`, where `step === count` shows `CompletedContent`), auto-derived when omitted, with 1-based display numbers in `Steps.Indicator`.

---

## 2. Component APIs (All 7 Primitives / Extensions)

Every primitive follows decision-62: unstyled `@layer lu.core` CSS, opt-in `.lu-*` default theme in `@layer lu.theme`, light-DOM `<lu-*>` custom elements via `?client` scripts, `bind:*` two-way bindings, lowercase DOM events, `Field`/`Form` integration where applicable, RTL via logical properties + `[dir="rtl"]`, `forced-colors: active`, and graceful no-JS SSR.

| Component / Entry | Custom Element / Class | Parts | Key Props / State | No-JS SSR Fallback |
| :--- | :--- | :--- | :--- | :--- |
| **Progress** *(extension of `@lumiose/ui/progress`)* | *(no element)* `.lu-progress` + `.lu-progress-circle` | Existing `Root`, `Label`, `Track`, `Value` + **`Circle`**, **`CircleTrack`**, **`CircleRange`** | Reuses `value` (`number \| null`), `min`, `max`, `format`, `locale`, `getAriaValueText`, `--lu-value`; exposes `--lu-size`, `--lu-thickness`; visually-hidden `<progress>` inside `Circle` preserves `<label for>` and hides overlaid `Value` from double-announcement | Full static SSR SVG ring & native `<progress>` with zero JS |
| **AngleSlider** `@lumiose/ui/angle-slider` | `<lu-angle-slider>` `.lu-angle-slider` | `Root`, `Label`, `Control`, `Thumb`, `MarkerGroup`, `Marker`, **`Value`**, `Input` | `value`, `defaultValue` (`0`), `onValueChange`, `onValueCommitted`, `step` (`1`), `largeStep` (`15`), `disabled`, `readOnly`, `name`, `form`, `format`, `locale`; modulo-360 wrap (`0–359`, 0 deg at 12 o’clock clockwise); `--lu-angle`, `--lu-marker-value`; `data-state="at-value\|under-value\|over-value"`; `Field`/`Form` wired | Visible native `<input type="number" min="0" max="359">` submits in `<form>`; upgraded dial hides/syncs it |
| **Clipboard** `@lumiose/ui/clipboard` | `<lu-clipboard>` `.lu-clipboard` | `Root`, `Label`, `Control`, `Input`, **`Value`**, `Trigger`, `Indicator`, `Status` | `value`, `defaultValue`, `target` *(optional element id / Invoker Command `--copy`)*, `timeout` (`2000`), `onValueChange`, `onStatusChange` (`{ copied, failed }`), `lang`; `data-copied`, `data-failed`; external `role="status"` live region with localized `"Copied"`/`"Copy failed"` + VoiceOver repeat `\u00A0`; never disables `Trigger` while copied | `Clipboard.Input` is a selectable readonly `<input>`; `Trigger` stays hidden until `:defined` |
| **ColorField** `@lumiose/ui/color-field` | `<lu-color-field>` `.lu-color-field` | `Root`, `Trigger` *(owns overlaid `<input type="color">` + default visual swatch when empty)*, `Swatch`, **`Value`** | `value`, `defaultValue` (`#000000`), `onValueChange`, `onValueCommitted`, `name`, `form`, `required`, `disabled`, `list` *(or `presets?: string[]` rendering `<datalist>`)*, `alpha`, `colorspace`, `lang`; `--lu-color`; `forced-color-adjust: none` on swatch fill only; `Field`/`Form` wired | Native `<input type="color">` stays visible (`opacity: 1`) until `:defined` upgrades swatch |
| **DateField** `@lumiose/ui/date-field` | `<lu-date-field>` `.lu-date-field` | `Root`, `Input`, `Trigger` | `type?: "date" \| "datetime-local" \| "time" \| "month" \| "week"` *(default `"date"`)*, `value`, `defaultValue`, `onValueChange`, `min`, `max`, `step`, `name`, `form`, `required`, `disabled`, `readOnly`, `lang`; `Field`/`Form` wired; `showPicker()` wrapped in `try/catch` with `focus()` fallback | Plain native `<input type="date\|datetime-local\|time">`; custom trigger hidden until `:defined` |
| **Editable** `@lumiose/ui/editable` | `<lu-editable>` `.lu-editable` | `Root`, `Label`, `Area`, `Preview`, `Input`, `Textarea`, `Control`, `EditTrigger`, `SubmitTrigger`, `CancelTrigger` | `value`, `defaultValue`, `editing`, `defaultEditing`, `onValueChange`, `onValueCommit`, `onValueRevert`, `onEditChange`, `activationMode` (`"click" \| "dblclick" \| "focus" \| "none"`, default `"click"`), `submitMode` (`"both" \| "enter" \| "blur" \| "none"`, default `"both"`), `selectOnFocus` (`true`), `autoResize`, `placeholder`, `maxLength`, `disabled`, `readOnly`, `name`, `form`, `lang`; IME-safe `Enter` (`isComposing \|\| keyCode === 229`), `Escape` stops propagation inside `<dialog>` | Renders the native `<input>` / `<textarea>` directly until `:defined`, so forms still edit & submit |
| **Marquee** `@lumiose/ui/marquee` | `<lu-marquee>` `.lu-marquee` | `Root`, `Viewport`, `Content`, `Item`, `Edge` (`side="start" \| "end"`), **`Toggle`** | `side` (`"start" \| "end" \| "top" \| "bottom"`, logical for RTL), `speed` (`50` px/s), `spacing`, `autoFill`, `reverse`, `paused`, `defaultPaused`, `onPausedChange`, `pauseOnInteraction` (`true`), `loopCount`, `onLoopComplete`, `lang`; `ResizeObserver` duration calc + `IntersectionObserver` off-screen pause; clones get `aria-hidden="true" inert` | Static scrollable flex strip (single copy, no hidden content) |
| **Steps** `@lumiose/ui/steps` | `<lu-steps>` `.lu-steps` | `Root`, `List`, `Item`, `Trigger`, `Link`, `Indicator`, `Title`, `Description`, `Separator`, `Content`, `CompletedContent`, `PrevTrigger`, `NextTrigger` | `step`, `defaultStep`, `count` *(auto-derived if omitted)*, `onStepChange`, `onStepComplete`, `linear` (`false`), `orientation` (`"horizontal" \| "vertical"`), `lang`; `data-state="complete\|current\|incomplete"`, `data-complete`, `data-current`, `data-incomplete`, `aria-current="step"` | Active step `Content` visible, others `hidden`; `<Steps.Link>` navigates normally |

---

## 3. Complete SVG Icon Inventory (`--lu-icon-*`)

Existing 14 tokens in `packages/ui/src/themes/default.css`: `chevron-down`, `chevron-right`, `arrow-down`, `check`, `minus`, `plus`, `x`, `ellipsis`, `dot`, `info`, `warning`, `alert`, `eye`, `eye-off`.

All icons follow `packages/ui/DESIGN.md` section 4: `16x16` SVG mask data URIs on `:where(html)` (never `:root`), `stroke-width="1.5"`, `stroke-linecap="round"`, `stroke-linejoin="round"`, painted on `background: currentColor` with `forced-color-adjust: none` in `forced-colors: active`, applied only to `:empty` icon/button slots.

### New SVG icons (6 total)

| Token | Used By | Visual Description |
| :--- | :--- | :--- |
| `--lu-icon-copy` | `Clipboard.Trigger` / `Clipboard.Indicator` (idle) | Two overlapping squares/sheets |
| `--lu-icon-calendar` | `DateField.Trigger` (`date`, `datetime-local`, `month`, `week`) | Calendar frame with two top rings + header bar |
| `--lu-icon-clock` | `DateField.Trigger` (`time`) | Circle with 12-to-3 hands |
| `--lu-icon-pencil` | `Editable.EditTrigger` (`:empty`) | Diagonal pencil |
| `--lu-icon-pause` | `Marquee.Toggle` (running state, `:empty`) | Two vertical bars |
| `--lu-icon-play` | `Marquee.Toggle` (paused state, `:empty`; not mirrored in RTL) | Right-pointing triangle |

### Reused existing icons
- `--lu-icon-check`: `Clipboard` (`data-copied`), `Editable.SubmitTrigger` (`:empty`), `Steps.Indicator` (`data-complete`)
- `--lu-icon-x` / `--lu-icon-alert`: `Editable.CancelTrigger` (`:empty`), `Clipboard` (`data-failed`)
- `--lu-icon-chevron-right` *(RTL-mirrored)*: optional `:empty` `Steps.PrevTrigger` / `Steps.NextTrigger`
- No icons needed for circular `Progress`, `AngleSlider`, or `ColorField` (the bordered color swatch itself is the affordance; avoiding a pipette icon prevents confusion with the screen-sampling `EyeDropper` API).

Consolidate existing `--lu-icon-info`, `--lu-icon-warning`, `--lu-icon-alert`, `--lu-icon-eye`, and `--lu-icon-eye-off` declarations into the single `:where(html)` icon block at the top of `packages/ui/src/themes/default.css` so all 20 icon tokens live in one place.

---

## 4. Implementation Plan

1. **Wave 1 — Shared icons/labels & self-contained controls:**
   - Consolidate icon block + add the 6 new `--lu-icon-*` tokens in `packages/ui/src/themes/default.css` and localized labels (`Copy`, `Copied`, `Copy failed`, `Edit`, `Save`, `Cancel`, `Pause`, `Play`, `Choose color`, `Choose date`, `Choose date and time`, `Choose time`, `Completed`) in `packages/ui/src/locale/labels.ts`.
   - Circular `Progress` extension (`packages/ui/src/progress/`).
   - `Clipboard` (`packages/ui/src/clipboard/`).
   - `ColorField` (`packages/ui/src/color-field/`).
   - `DateField` (`packages/ui/src/date-field/`).
2. **Wave 2 — Richer interactive primitives:**
   - `AngleSlider` (`packages/ui/src/angle-slider/`).
   - `Editable` (`packages/ui/src/editable/`).
   - `Marquee` (`packages/ui/src/marquee/`).
   - `Steps` (`packages/ui/src/steps/`, horizontal + both vertical layouts).
3. **Wiring, docs, gallery & verification for every component (per `packages/ui/DESIGN.md`):**
   - Exports in `packages/ui/package.json` (`exports` + `publishConfig.exports`), `packages/ui/src/index.ts`, and `packages/ui/src/styles.css`.
   - Default theme styles (`.lu-*`) in `packages/ui/src/themes/default.css` (light, dark, `forced-colors: active`, RTL, reduced-motion, >=24x24px targets, 320px reflow).
   - Component docs in `packages/ui/docs/*.md`, categories in `apps/web/src/content/ui-gallery.ts`, regenerate `llms.txt` (`pnpm --filter @lumiose/ui docs:gen`) and live `/ui` demos (`pnpm --filter @lumiose/web ui:demos`).
   - Unit + SSR + happy-dom script + type tests + Playwright WCAG 2.2 AA axe/interaction e2e + visual review screenshots in `/ui` before committing.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- All M18 tasks implement against one explicit, user-approved public API and accessibility contract.
- packages/ui/src/themes/default.css consolidates all 20 --lu-icon-* tokens in one :where(html) block and packages/ui/src/locale/labels.ts covers built-in accessible labels across all 10 supported locales.
- ColorPicker and DatePicker remain unreserved for any future custom-popover spectrum or calendar pickers.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Separate ProgressCircular package entry (rejected: duplicates Progress Root/Label/Value/formatting logic).
- CSS conic-gradient-only circular progress without SVG parts (rejected: limits headless stroke-linecap/dashed-track customization and requires forced-color-adjust: none).
- Transparently overlaying <input type="date"> with opacity: 0 on desktop (rejected: creates 3-6 invisible shadow-DOM tab stops violating WCAG 2.4.7 and breaks desktop Firefox/Safari click-to-open).
- Relying on input.showPicker() alone for native pickers (rejected: unsupported/restricted on iOS Safari for color/date/datetime inputs).
- Trigger-only formatted DateField button as the default mode (rejected: blocks typing distant dates like birth dates and adds fragile iOS VoiceOver branching).
- Bundling an editable hex text input inside ColorField (rejected: creates dual-control Field.Label ambiguity; composing ColorField + Input inside InputGroup.Root is cleaner).
- Forcing role="tablist" on Steps.List (rejected: breaks non-interactive progress trackers and multi-page routed steppers; <ol role="list"> + aria-current="step" fits all three).
- Defaulting Editable activationMode to "focus" (rejected: shifts context unexpectedly on Tab, borderline WCAG 3.2.1).
- Omitting a pause toggle on Marquee (rejected: fails WCAG 2.2.2 Pause, Stop, Hide for auto-scrolling content lasting >5s).
- Using Ark UI ValueText part names (rejected: inconsistent with existing Slider.Value, Progress.Value, and Meter.Value).
<!-- SECTION:ALTERNATIVES:END -->

