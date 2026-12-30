---
id: decision-102
title: The default theme paints the page
date: '2026-12-30T23:31:35Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
`themes/default.css` sets `color-scheme: light dark` on `:root` but never sets the page's background or text colour. In dark mode a new app shows the browser canvas (#121212) behind the theme's #000 surfaces, and axe measures muted text against the wrong background. The contrast table in `theming.md` assumes `--lu-background` is the page (doc-13).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30. The default theme sets `background: var(--lu-background)` and `color: var(--lu-foreground)` on `:root`, in its `lu.theme` layer, so app CSS still wins. Primitives are unaffected, and the theme stays opt-in.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- `create-lumiose --ui` apps and the Installation steps need no page colours of their own.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Leave page colours to the scaffold and the Installation page. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

