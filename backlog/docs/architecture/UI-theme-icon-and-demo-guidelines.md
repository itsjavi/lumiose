---
id: doc-12
title: UI theme, icon and demo guidelines
created_date: '2026-12-27T03:10:50Z'
labels:
  - guide
---
# UI theme, icon and demo guidelines

Conventions for `@lumiose/ui` default-theme styling (`packages/ui/src/themes/default.css`), component docs (`packages/ui/docs/*.md`), and the `/ui/` gallery (`apps/web`). Builds on `decision-62`, `decision-64`, `decision-90`, and `doc-9`.

## 1. Icons and embedded indicators

- Never add raw Unicode glyphs (`✓`, `⌄`, `×`, `›`, `▾`), rotated CSS border chevrons, or unstyled UA icons (`::picker-icon`, `option::checkmark`) in `default.css` or component docs demos.
- Use the shared `16×16` SVG mask tokens (`--lu-icon-chevron-down`, `--lu-icon-chevron-right`, `--lu-icon-check`, `--lu-icon-minus`, `--lu-icon-plus`, `--lu-icon-x`, `--lu-icon-dot`) painted onto `background: currentColor` (`stroke-width="1.5"`, `1.75` on check, rounded caps and joins).
- Mirror directional icons in RTL with `scale: -1 1` rather than adding a second glyph.
- Every masked icon rule must be listed under `@media (forced-colors: active)` with `forced-color-adjust: none; background: currentColor` (or `HighlightText` on `Highlight` fills such as checked Checkbox) so high-contrast themes do not erase the mask fill.
- Keep custom-children escape hatches intact: apply default icon masks on `:empty` slots (`Combobox.Trigger`, `Combobox.Clear`, `NavigationMenu.Icon`, `NumberField.Decrement`, `NumberField.Increment`, `Toast.Close`) so apps can pass their own icons.

## 2. Visual states and `:root` token parsing

- Pressed, selected, and highlighted states invert (`--lu-primary` / `--lu-primary-foreground`) rather than drawing thick inset bars. Keep 21:1 text/background contrast in light and dark.
- `apps/web/src/content/ui-theme.ts` parses the first `:root { ... }` block of `default.css` to render `/ui/theming` colour swatches. Keep non-colour custom properties (`--lu-icon-*`) outside that `:root` block (on `:where(html)`) so apps can still override them on `:root` without polluting the palette table.

## 3. Cascade layers and preview isolation

- `@lumiose/ui` declares `@layer lu.core, lu.theme;` first. Any unlayered CSS rule inside `apps/web/src/components/UiPreview.stsx` overrides `@layer lu.theme`.
- Never write unlayered descendant `color` rules that match ARIA/popover/navigation-menu links (they cause black-on-black or white-on-white hover states when `@layer lu.theme` inverts the item background). Exclude `[role]`, `[popover] a`, and `.lu-navigation-menu a`.

## 4. Native CSS pitfalls

- **Customizable `<select>` (`appearance: base-select`):** Set `box-sizing: border-box` on `option` (since `all: revert-layer` reverts box-sizing resets). Give `optgroup` explicit block/inline padding and pair it with negative `margin-inline` on `optgroup option` so group labels align cleanly while hovered options still span edge to edge.
- **Flex slot inputs (e.g. OTP Field):** Inside shrink-to-fit forms, flex items with `flex: 0 1 <basis>` collapse to `min-inline-size` unless explicit `inline-size` is also set.

## 5. Naming, gallery categories, and stable demos

- Name components after how developers use them (e.g. `Radio Group`, not `Radio`). Keep `packages/cli/src/docs/ui.test.ts` in sync when a single doc page documents multiple exports.
- Add every new component to `COMPONENT_CATEGORIES` in `apps/web/src/content/ui-gallery.ts` so the `/ui/` category tabs and counts include it.
- Gallery cards put the component title and link at the top over a fixed-height scrollable stage (`block-size: 16rem`) in a responsive `auto-fill` grid.
- Write `tsx check` examples in `packages/ui/docs/*.md` so interacting with them does not jump controls under the pointer: give containers with changing status text a fixed `inline-size` or stack status text below the control, use `lu-button` on demo buttons, add placeholders on bare inputs, and give right-click targets a visible cue.
