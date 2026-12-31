---
id: decision-107
title: >-
  @lumiose/ui server HTML looks like the upgraded component, with no shift on
  upgrade
date: '2026-12-31T13:30:40Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Components render server HTML that works without JavaScript, and their scripts upgrade it (decision-62). Several look different before or without the script: AngleSlider is a plain number input without JavaScript and a dial with it; ColorField and DateField show native inputs until their elements are defined; some parts are hidden until the script loads (Steps triggers, Clipboard, the Editable preview) and appear on upgrade; Combobox fills in its label on load (TASK-685). Upgrading then swaps styles or shifts the layout, and people without JavaScript see a different component.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-31.

- With JavaScript disabled, a component looks like its initial state with JavaScript enabled, or very close.
- Loading the script causes no layout shift and no noticeable visual swap or flash of differently styled parts.
- The server HTML therefore renders the upgraded structure, sizes and look. Native fallbacks are styled to match or built into the upgraded look (for example, AngleSlider renders its dial at its value on the server). Parts that work only with JavaScript keep their place instead of appearing on upgrade.
- Automated checks guard it: for each component, the render without JavaScript matches the initial render after upgrade, and the upgrade records no layout shift.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Amends decision-62's no-JavaScript requirement with a visual one, and revisits decision-92's native-picker patterns (AngleSlider's visible number input, ColorField's and DateField's native inputs until defined).
- TASK-685 (Combobox label on the server) falls under it.
- packages/ui/DESIGN.md states the rule; each component page's "Without JavaScript" section matches.
<!-- SECTION:CONSEQUENCES:END -->

