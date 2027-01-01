# Lumiose UI Design Guidelines

Theme-agnostic design and engineering rules for `@lumiose/ui` primitives, themes, docs examples, and
the `/ui` gallery. Every rule holds regardless of palette, corner radius, or typography; `decision-90`
covers the default theme's monochrome identity, `decision-62` covers native-HTML architecture, and
`doc-9` covers low-level DOM/a11y pitfalls.

## 1. Layers and themeability

- **Keep primitives headless.** Component stylesheets (`*.css`) sit in `@layer lu.core` and carry
  only structural layout, top-layer placement, visibility, and measured CSS variables. Visual look
  lives in `@layer lu.theme` (or app CSS outside layers) so consumer CSS always overrides without
  specificity wars.
- **Express colour through semantic tokens.** Themes style controls with `--lu-*` custom properties
  (`--lu-background`, `--lu-foreground`, `--lu-popover`, `--lu-primary`, `--lu-secondary`,
  `--lu-muted`, `--lu-accent`, `--lu-destructive`, `--lu-border`, `--lu-input`, `--lu-ring`,
  `--lu-radius`) using `light-dark()` so every component follows `color-scheme` automatically.
- **Keep non-colour tokens out of `:root`.** `apps/web/src/content/ui-theme.ts` parses the first
  `:root { ... }` block of `default.css` to generate `/ui/theming` colour swatches. Declare icon or
  structural defaults on `:where(html)` so apps can still override them on `:root`.
- **Protect layered theme rules inside previews.** Unlayered CSS wins over `@layer lu.theme`. Any
  preview wrapper (such as `apps/web/src/components/UiPreview.stsx`) must exclude ARIA, popover,
  and navigation-menu descendants (`[role]`, `[popover] a`, `.lu-navigation-menu a`) from unlayered
  `color` rules so inverted hover and highlight states keep full contrast.

## 2. Geometry: one frame per control

- **Avoid nested rectangles.** A control has one outer frame; never draw a focus ring or inner card
  inside an already-bordered frame.
- **Focus indicators match the control shape:**
  - Bordered text and picker controls (`Input`, `Combobox`, `Select`, `NumberField` group,
    `OTPField` active slot): thicken the control's own border (`outline-offset: -1px`, zero layout
    shift).
  - Highlighted list and menu items (`Menu`, `ContextMenu`, `Combobox`, `Select`, open `Menubar`
    trigger, `NavigationMenu` popover link): fill edge-to-edge with `--lu-primary` /
    `--lu-primary-foreground` and suppress any redundant outline on the highlighted item.
  - Standalone controls (`Button`, `Toggle`, `Switch`, `Tabs`, `Collapsible`/`Accordion` summary,
    `Slider` thumb, `Toolbar` link): draw a 2px ring 2px outside the control.
  - Small hit boxes (`Checkbox`, `Radio`): draw a 2px ring around the 24px target.
- **Popups align cleanly with their anchor.** Use `--lu-input` for both outlines so changing
  popup text preserves the control edge. Square option lists (`Combobox`, `Select`) share a
  border with their input. Curved frames need a 4px gap on either side of a flip. Floating
  popups (`Menu`, `Popover`, `NavigationMenu`, `PreviewCard`, `Tooltip`) keep a deliberate gap
  (`4px`–`8px`).

## 3. States, contrast, and accessibility

- **Encode every state with shape, mark, position, or inversion — never hue alone.** Pressed,
  checked, indeterminate, selected, active, current, and invalid states must remain distinguishable
  in monochrome, colour-blindness, and forced-colours modes.
- **Keep toggle and active states familiar.** Use foreground/background inversion (`--lu-primary` on
  `--lu-primary-foreground`) for pressed toggles, filled buttons, checked controls, and active list
  items rather than ad-hoc thick edge bars.
- **Meet WCAG 2.2 AA in both light and dark:** at least `4.5:1` for text and muted text, `3:1` for
  control borders (`--lu-input`), focus rings (`--lu-ring`), and non-text state indicators. Keep
  `--lu-border` decorative (separators, dividers), never as the sole outline of an interactive
  control.
- **Support `forced-colors: active`.** Re-establish fills, bars, thumbs, and highlighted states with
  system colours (`Highlight`, `HighlightText`, `ButtonText`, `Canvas`, `CanvasText`). Pair masked
  icons with `forced-color-adjust: none; background: currentColor` so high-contrast themes never
  erase them.
- **Preserve targets, motion, RTL, and reflow:**
  - Every interactive pointer target is at least `24 × 24px`; standard controls are `36px`
    (`2.25rem`) tall.
  - Gate every transition and keyframe animation on `@media (prefers-reduced-motion: no-preference)`.
  - Use logical CSS properties (`inline-size`, `block-size`, `margin-inline`, `inset-inline`) and
    `[dir="rtl"]` selectors (not `:dir(rtl)`, which Lightning CSS lowers to `:lang()`).
  - Every component and doc example reflows cleanly down to `320px` without horizontal page scroll.

## 4. Iconography

- **One consistent vector icon system.** Themes draw embedded UI indicators (chevrons, checkmarks,
  clear/close marks, stepper `+`/`−`, menu radio dots) from a single `16×16` SVG mask set
  (`--lu-icon-*`) painted onto `background: currentColor` with uniform stroke weight (`1.5`, `1.75`
  for small checkmarks) and matching optical size (`0.875rem` inside controls, `0.75rem` inside
  chips).
- **Avoid font-dependent Unicode glyphs and browser-inconsistent UA icons** (`✓`, `⌄`, `×`, `›`,
  `▾`, unstyled `::picker-icon`, unstyled `option::checkmark`, rotated CSS border hacks). Mirror
  directional icons in RTL with `scale: -1 1`.
- **Keep user overrides effortless.** Apply default theme icon masks on `:empty` icon/button slots
  (`Combobox.Trigger`, `Combobox.Clear`, `NavigationMenu.Icon`, `NumberField.Decrement`,
  `NumberField.Increment`, `Toast.Close`) so passing custom children replaces the default icon cleanly.

## 5. Shared selectable-item, group, and popup contract

List- and menu-based primitives (`Menu`, `ContextMenu`, `Combobox`, `Autocomplete`, `Select`, and
new list primitives such as `Command` and `InlineAutocomplete`) share one visual contract in
`packages/ui/src/themes/default.css` (`decision-91`).

- **Keep the public one-class-per-component API.** Do not introduce public `.lu-listbox` or
  `.lu-item` utility classes. Instead, add each primitive's component class (`.lu-command`,
  `.lu-inline-autocomplete`, etc.) to the grouped rules in the `Selectable items, groups and popups`
  section of `default.css` and reuse the internal `:where(html)` geometry tokens (`--lu-item-*`,
  `--lu-group-label-*`). Keep `:where(html)` tokens to literal measurements — never `var()`
  references to colour or radius tokens, which must resolve dynamically inside themed subtrees.
- **Popup frame:** `padding: 0`, `border: 1px solid var(--lu-input)`,
  `border-radius: min(var(--lu-radius) - 2px, 0.625rem)`, `background: var(--lu-popover)`,
  `color: var(--lu-popover-foreground)`, `font-size: 0.875rem`, `line-height: 1.25`. Items reach the
  popup edge so highlighted rows never draw a box inside a box. Square pickers (`Combobox`,
  `Select`) overlap the control border by 1px. Rounded pickers and floating popups (`Menu`,
  button-triggered `Command.Popup`, caret-anchored `InlineAutocomplete.Popup`) keep a small gap
  (`0.25rem`).
- **Item geometry:** `min-block-size: var(--lu-item-height)` (`2rem`),
  `padding: var(--lu-item-padding-block) var(--lu-item-padding-inline)` (`0.375rem 0.75rem`),
  `gap: var(--lu-item-gap)` (`0.5rem`), square rows clipped by the outer frame,
  `box-sizing: border-box`, flex row (`align-items: center`), `text-align: start`, `cursor: default`.
- **Inverted highlight and focus:** Active enabled items (`[data-highlighted]:not([aria-disabled="true"])`,
  plus `[aria-expanded="true"]` for submenu triggers and `option:is(:hover, :focus-visible):not(:disabled)`
  for `Select`) fill edge-to-edge with `background: var(--lu-primary); color: var(--lu-primary-foreground); outline: none;`.
  Mirror the selector in `@media (forced-colors: active)` with `background: Highlight; color: HighlightText;`.
  Items that can take DOM focus without inverting (e.g. disabled menu items) keep an inward
  `2px solid var(--lu-ring)` (`outline-offset: -2px`) rule declared before the highlight rule.
- **Disabled text dimming:** Dim disabled items (`[aria-disabled="true"]`, `:disabled`) via
  `color: color-mix(in srgb, var(--lu-muted-foreground) 55%, transparent)` — never `opacity` — so
  focus rings keep full contrast and icons using `currentColor` dim alongside the label. Exclude
  disabled items from the inverted highlight rule.
- **Group labels:** `[role="group"] > [role="presentation"]` (and `<optgroup>`) share
  `color: var(--lu-muted-foreground)`, `font-size: var(--lu-group-label-font-size)` (`0.75rem`),
  `font-weight: var(--lu-group-label-font-weight)` (`500`),
  `letter-spacing: var(--lu-group-label-letter-spacing)` (`0.04em`), and
  `line-height: var(--lu-group-label-line-height)` (`1.4`), with
  `padding: var(--lu-item-padding-block) var(--lu-item-padding-inline)` on standalone group labels.
  Keep group rules before disabled dimming and inverted highlight in cascade order.
- **Separators:** `[role="separator"]` and `<hr>` inside list/menu popups use
  `block-size: 0; margin: 0; border: 0; border-block-start: 1px solid var(--lu-border);` so they
  draw a 1px decorative divider that also survives `forced-colors: active`.
- **Checkmarks and indicator marks:** Selection-oriented items (`Combobox`, `Select`,
  `Menu.CheckboxItem`, `Menu.RadioItem`) reserve a `var(--lu-item-mark-size)` (`0.875rem`) leading
  `::before` (or `::checkmark`) slot and paint `--lu-icon-check` (or `--lu-icon-dot`) onto
  `background: currentColor`, paired with `forced-color-adjust: none; background: currentColor` in
  `forced-colors: active`. Action lists without persistent selection (`Menu.Item`, `Command.Item`,
  `InlineAutocomplete.Item`) omit the empty leading gutter unless an item carries an explicit icon
  or selection state.
- **Cross-browser pseudo-element isolation:** Keep customizable `<select>` pseudo-elements
  (`::picker(select)`, `::picker-icon`, `::checkmark`) out of comma-grouped standard selectors
  (including inside `@media (forced-colors: active)`) so browsers that do not parse them never
  discard the standard rules for `Menu`, `Combobox`, `Command`, or `InlineAutocomplete`.

## 6. Native CSS resilience

- **Customizable `<select>` (`appearance: base-select`):** Set `box-sizing: border-box` on `option`
  (required whenever `all: revert-layer` is active in a preview). Give `optgroup` explicit top and
  inline padding (`padding: 0.5rem var(--lu-item-padding-inline) 0`) paired with negative
  `margin-inline` on `optgroup option` so group labels breathe and align while hovered options
  remain edge-to-edge.
- **Classic `<select>` fallback (Firefox):** Keep rules that hand the control's padding to
  `Select.Trigger` inside `@supports (appearance: base-select)`: elsewhere the trigger is hidden and
  the select keeps its own padding. A classic select draws no pseudo-elements, so its chevron is a
  background in the theme's colour (gradients, which take `var()`), not `::picker-icon`.
- **Shrink-to-fit flex slots (e.g. `OTPField`):** Set an explicit `inline-size` alongside
  `flex: 0 1 <size>` and a comfortable `min-inline-size` (`>= 2rem`) so character boxes never
  collapse into narrow strips inside auto-sized forms.

## 7. Without JavaScript: the upgraded look, with no shift (decision-107)

- **The server render is the upgraded initial state.** With JavaScript disabled, a component looks
  like it does once its script has run, before anyone touches it: the same structure, sizes and
  look. Render on the server what the script would otherwise draw (AngleSlider draws its dial at
  its value), so loading the script swaps no styles and shifts nothing.
- **Parts that need JavaScript keep their place.** A trigger or button that works only with the
  script is in the server HTML with `visibility: hidden` until its element is `:defined`, never
  `display: none`, so it appears where its space already was.
- **Native fallbacks match or are built in.** A native control that stands in for the upgraded
  part is styled like it, or becomes part of the upgraded look and stays in it (AngleSlider's
  number input is its readout and editor in both states). It stays the labelled control until the
  upgrade, and a part that only works upgraded, like a `role="slider"` thumb, stays out of focus
  and the accessibility tree until then, so no name is announced twice.
- **The check guards it.** `examples/ui-e2e/e2e/no-js-parity.e2e.ts` loads every fixture page
  with JavaScript off and on, in light and dark, and compares each component's size, parts,
  pixels and layout shifts. A new difference fails it; a known one is listed there with its
  reason, and each component page's "Without JavaScript" section says what differs.

## 8. Component naming, demos, and the `/ui` gallery

### Public names (decision-62, decision-95)

- **Name components for how developers use them.** Name a multi-item control as a group when a
  single instance makes no sense on its own (`Radio Group`, not `Radio`). Keep
  `packages/cli/src/docs/ui.test.ts` aligned when one page documents multiple exports.
- Use Base UI's names and conventions wherever it has an equivalent, including
  `onValueCommitted`, `loopFocus`, and `closeOnClick`. Give each API one name without aliases.
- Derive a custom element event from the callback by removing `on` and lowercasing the rest
  (`onEditingChange` → `editingchange`). Keep native events such as `input` and `change` on
  native-like form controls.
- Expose state flags as boolean `data-*` attributes. For example, a step carries exactly one of
  `data-complete`, `data-current`, and `data-incomplete`. Omit a flag when it is false.

### Demos and gallery

- **Label above or leading the demo.** In galleries and specimen views, place the component title
  and link above (or leading) its preview stage — never underneath in a shared-border grid where it
  reads as the heading of the next row.
- **Zero layout jump during interaction.** Gallery stages keep a fixed block size with internal
  vertical scroll (`overflow-y: auto`) so opening an `Accordion`, `Collapsible`, or validation error
  never resizes sibling cards. Inside `packages/ui/docs/*.md` `tsx check` examples:
  - Keep changing status text stacked below the control or inside a fixed `inline-size` wrapper so
    clicking a `Toggle`, `ToggleGroup`, `RadioGroup`, or typing in an `Input`/`Autocomplete` never
    shifts the control under the pointer.
  - Give bare form controls clean spacing, real `lu-button` classes, helpful placeholders on bare
    inputs, and an explicit visual cue on non-obvious triggers (e.g. `ContextMenu`).
- **Register every component everywhere it belongs:** categorize it in `COMPONENT_CATEGORIES`
  (`apps/web/src/content/ui-gallery.ts`), regenerate `llms.txt` (`pnpm --filter @lumiose/ui docs:gen`)
  and live demos (`pnpm --filter @lumiose/web ui:demos`), and cover it in `e2e/a11y.e2e.ts`.

## Review checklist

Before shipping a new component, theme change, or demo:

1. Check light, dark, `forced-colors: active`, RTL (`dir="rtl"`), keyboard-only, and `390px` views,
   and with JavaScript disabled: the page looks the same as after the upgrade (section 7).
2. Interact with every control in its live `/ui` cell: confirm zero pointer-target jump and full
   hover/highlight text contrast.
3. Verify all embedded icons use the `--lu-icon-*` tokens (or custom user children) with matching
   weight and alignment.
4. Keep `pnpm --filter @lumiose/ui docs:check`, `packages/cli/src/docs/ui.test.ts`, and
   `apps/web/src/content/ui-demos.test.ts` green.
