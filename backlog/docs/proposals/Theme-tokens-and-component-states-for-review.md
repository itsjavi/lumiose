---
id: doc-19
title: Theme tokens and component states
created_date: '2027-01-01T13:35:02Z'
updated_date: '2027-01-01T18:11:31Z'
labels:
  - ui
  - theme
---
**Approved in TASK-705 Q1 (decision-110).** This is the Balanced CSS token model for M20. The editor and both installers use this model. See TASK-723 for the checks against installed apps.

## Keep the default

Keep the 19 colours and radius in `packages/ui/themed/tokens.css`. Define the additional roles as optional overrides at their point of use. This matters when an app has its own token file, or when just a card changes its primary colour. A root declaration like `--lu-selection: var(--lu-primary)` would resolve at the root and miss the card’s change.

Use the current palette as the Monochrome preset. Offer Blue in the editor with coloured feedback, a 12px radius, soft shadows and 6px overlay blur. Either preset can be edited. A base colour generates a palette for each scheme. Changing a single value detaches only that value in that scheme. Keep those overrides through base changes, preset changes and shuffles. Reset beside the value relinks it. Reset theme asks first and restores the starting preset, including fonts and effects. Undo restores the previous draft.

## Colour map

Every name below starts with `--lu-`. Dashes within names are literal. A pair gives the light then dark default. References in the Default column follow the current value in **each** mode. Each role can be overridden separately. In each mode, an action shares one foreground across its resting, hover and pressed fills. Derivation in the editor can be more specific than the compatibility fallback in CSS.

| Existing name | Light / dark default | Where to use it and what to check |
| --- | --- | --- |
| background, foreground | #fff / #000, #000 / #fff | Page, plain actions and fields. Check text on the page and on plain hover and press fills. |
| card, card-foreground | #fff / #000, #000 / #fff | Card and grouped content. Check card text, links and descriptions here. |
| popover, popover-foreground | #fff / #000, #000 / #fff | Dialog, Menu and floating panels. Check text, descriptions and controls inside. |
| muted, muted-foreground | #f0f0f0 / #1a1a1a, #595959 / #a3a3a3 | Quiet fills, Skeleton and optional Empty icon treatment. Check secondary text on muted, page, card and popover. |
| accent, accent-foreground | #f5a300 / #ffd27a, #000 / #000 | Decorative highlights only. Keep the existing companion colour. Avoid using accent for meaning, focus or control edges. |
| primary, primary-foreground | #000 / #fff, #fff / #000 | Primary Button and Badge. Check the same text and icon against all three action fills. |
| secondary, secondary-foreground | #f0f0f0 / #1a1a1a, #000 / #fff | Secondary Badge and secondary action. Keep the current plain button independent. |
| destructive, destructive-foreground | #000 / #fff, #fff / #000 | Destructive actions. Check text on each fill and destructive outline content on the page. |
| border | #e2e2e2 / #262626 | Dividers and quiet edges. Use input for a boundary needed to identify a control. |
| input, ring | both #000 / #fff | Control boundary and outside focus indicator, each against its adjacent surface. Keep the existing offset and width. |

| Optional name | Default in either mode, in the absence of an override | Consumers and pairing |
| --- | --- | --- |
| primary-hover, primary-pressed | Mix primary with its text in sRGB, retaining 85% then 70% of the fill | Preserve Button and linked Badge hover. Press takes precedence over hover. |
| destructive-hover, destructive-pressed | Same mixes with the destructive pair | Destructive Button. Keep its foreground in both states. |
| secondary-hover, secondary-pressed | Mix secondary with its foreground, retaining 90% then 83% | Secondary action only (TASK-706 Q1). Keep plain at background → muted → border. |
| selection, selection-foreground | primary pair | Checked Switch, Checkbox, selected option or check mark. Check the mark against the fill and the selected control against its surroundings. |
| highlight, highlight-foreground | primary pair for a highlighted menu row | Pointer or keyboard highlight where the old style used primary. Preserve existing muted treatments on other items. Keep a check mark visible when selected and highlighted. |
| invalid | destructive | Invalid boundary, error message and field indicator. Check against both the field and the surrounding surface. |
| link | foreground | Underlined links in Typography and Prose. Check each reading surface. |
| info, info-foreground, info-border | background, foreground, input | Informational Alert. Check text and icon against fill, edge against fill and adjacent surface. |
| success, success-foreground, success-border | same as info | Success Alert. Keep the check. |
| warning, warning-foreground, warning-border | same as success | Warning Alert. Keep the dashed outline and triangle. |
| danger, danger-foreground, danger-border | background, destructive, destructive | Existing destructive Alert. Keep the 2px outline and octagon. Keep the public variant spelling. |

Preserve the exact per-part fallbacks. For example, an unthemed Alert description uses muted-foreground. Setting success-foreground colours title, icon and description together. Apply success-border to the entire outline.

Use the same border width on all four sides of each Alert, including in Monochrome. Remove the heavier leading edge in both writing directions. Use 1px for info, success and warning. Keep the octagon on assertive alerts without a variant. Preserve live-region behaviour independently of the palette. Keep disabled styling and system colours in forced-colour mode. Do not rely on colour alone for status, focus or selection.

For Listbox, moving focus can leave selection behind. Keep focus visible with ring, including when the row is highlighted or selected. Wait for its actual parts before wiring the selectors. Use the existing part and state hooks as the render work lands (decision-112). A title can change heading level and an action can be a link. Preserve semantics, focus and template sizing in each case.

## Spacing

Use one setting for the whole theme in Light, Dark and Compare (TASK-712 Q2). **Compact** fits more items in the same sidebar or table. **Default** preserves current spacing, including when a theme omits the setting. **Spacious** gives form controls and groups more room. Changing the colour preset keeps the spacing choice.

Adjust control and row heights, component padding and gaps together. Leave type size, focus indicators and app layout independent. Preserve at least 24 × 24px pointer targets. Allow rows to grow for wrapped text. Check attached menus, joined controls and collapsed sidebars at each density.

The editor, theme link and installed styles must agree on the setting. TASK-728 covers the components. TASK-728 Q1 approves the optional `--lu-density` property. Use -1 for Compact, 0 for Default and 1 for Spacious. At the default root font size, a 36px control becomes 32px or 40px. Omitting the property keeps the original measurements.

## Type, shape and effects

| Name (radius already exists) | Default in both modes | Editor and scope |
| --- | --- | --- |
| font-body, font-heading, font-code | inherit app font, follow body, system monospace | Body and controls, titles, code and pre. An explicit heading choice stays independent until Follow body. Load only chosen families. |
| text-size, leading | 1rem, 1.5 for reading text | Base for Typography and opt-in Prose. Preserve native heading semantics, component-specific sizes and spacing. Leave unrelated HTML alone. |
| radius, corner-shape | 0, round | One radius and optional shape for eligible surfaces and controls. Zero switches rounding off. Unsupported shapes stay rounded. Preserve circles, pills, joined edges, indicator geometry and hit areas. |
| shadow, shadow-overlay | none, none | Cards and raised panels, then dialogs and floating layers. Generate both from None, Soft or Hard and a strength. Keep visible borders without shadows. |
| backdrop-blur | 0px | Full-screen modal backdrops only. Keep the existing scrim even with blur off or unavailable. |
| duration-fast, duration, duration-slow, duration-pulse, ease | fall back to each original time and easing | Switch and menus, ordinary transitions, larger reveals, Skeleton pulse, transition curve. The study generates 120, 150, 250 and 1500 ms at normal speed. Preserve e.g. Menu’s 100ms, 200ms transitions and Skeleton’s ease-in-out when absent. |

Keep headless structure in lu.core and visual rules in lu.theme. Component measurements, masks, arrow offsets and animation keyframes stay private. Gate motion on no-preference. Off removes movement including infinite pulses, with an immediate usable final state. A zero-duration repeating animation alone is insufficient. Leave functional progress indicators legible. Preserve forced colours and readable fallback surfaces without filters.

## Compatibility examples

An app with an edited copy of tokens.css can add an updated component alone. The newer themed CSS reads the optional property where it paints the part. For example, inside the existing success rules and the primary hover rule respectively:

```css
.lu-alert[data-variant="success"] {
  background: var(--lu-success, var(--lu-background));
  border-color: var(--lu-success-border, var(--lu-input));
}
.lu-alert[data-variant="success"] :where(p) {
  color: var(--lu-success-foreground, var(--lu-muted-foreground));
}
.lu-button[data-variant="primary"]:enabled:hover {
  background: var(--lu-primary-hover,
    color-mix(in srgb, var(--lu-primary) 85%, var(--lu-primary-foreground)));
}
```

These illustrate value resolution only. Keep the actual enabled, hover-capability and render selectors from the component. A nested theme can inherit all but its own choices. For example, where the parent sets only the original palette:

```css
.release {
  --lu-primary: light-dark(#2255db, #8ea8ed);
  --lu-primary-foreground: light-dark(#fff, #000);
  --lu-radius: 0.75rem;
}
.release .danger-zone {
  --lu-danger: light-dark(#ffe9ee, #401e2c);
  --lu-danger-foreground: light-dark(#861635, #ffc7d4);
  --lu-danger-border: light-dark(#bb4765, #ef818c);
}
```

A parent’s explicit hover or selection also inherits. To rejoin the local fallback, set that optional property to `initial` on the subtree. For a full exported palette, emit the resolved light and dark pair for every generated override, or omit it when the CSS fallback matches both. Keep links and per-mode overrides in the editor model. Keep the package palette parser, swatch page and theme tests aware of optional roles and non-colour settings.

Load the editable src/ui-theme.css after the UI styles, with any local Fontsource imports first. Existing copies see changes to names they already consume. For newer roles, compare the affected component’s CSS with its current template and merge just those declarations and fallbacks. Keep local selectors, structure and edits. The installer must leave copied components alone, stop on a changed generated stylesheet and explain how to merge manually (decision-111).

## Checks before shipping

Check normal text at 4.5:1 and required non-text edges and indicators at 3:1, on each actual adjacent surface in both modes. Keep focus visible independently. Check hover, press, selected plus highlighted, invalid plus focused, and forced colours. Compare unrounded ratios. Show the failing pair, mode, ratio and reset path without blocking a manual export. Only accept passing generated themes. If overrides prevent a shuffle, keep the current draft. The study checks a subset of pairs and illustrates the interaction. Component tests and the full rendered contrast matrix still belong to the implementation tasks.
