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
- **Popups align cleanly with their anchor.** Attached option lists (`Combobox`, `Select`) share a
  border with their input (`--lu-side-offset: -1px`) and let options reach the popup edge. Floating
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

## 5. Native CSS resilience

- **Customizable `<select>` (`appearance: base-select`):** Set `box-sizing: border-box` on `option`
  (required whenever `all: revert-layer` is active in a preview). Give `optgroup` explicit top and
  inline padding (`padding: 0.5rem 0.75rem 0`) paired with negative `margin-inline` on
  `optgroup option` so group labels breathe and align while hovered options remain edge-to-edge.
- **Shrink-to-fit flex slots (e.g. `OTPField`):** Set an explicit `inline-size` alongside
  `flex: 0 1 <size>` and a comfortable `min-inline-size` (`>= 2rem`) so character boxes never
  collapse into narrow strips inside auto-sized forms.

## 6. Component naming, demos, and the `/ui` gallery

- **Name components for how developers use them.** Name a multi-item control as a group when a
  single instance makes no sense on its own (`Radio Group`, not `Radio`). Keep
  `packages/cli/src/docs/ui.test.ts` aligned when one page documents multiple exports.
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

1. Check light, dark, `forced-colors: active`, RTL (`dir="rtl"`), keyboard-only, and `390px` views.
2. Interact with every control in its live `/ui` cell: confirm zero pointer-target jump and full
   hover/highlight text contrast.
3. Verify all embedded icons use the `--lu-icon-*` tokens (or custom user children) with matching
   weight and alignment.
4. Keep `pnpm --filter @lumiose/ui docs:check`, `packages/cli/src/docs/ui.test.ts`, and
   `apps/web/src/content/ui-demos.test.ts` green.
