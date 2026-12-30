---
id: decision-104
title: '@lumiose/ui''s built-in labels default to the page''s language'
date: '2026-12-30T23:31:40Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
Built-in labels are localised per instance. Spinner, Clipboard, Editable, Steps, Marquee, PasswordField and DateField read a `lang` prop, and older components need `aria-label`, `removeLabel` or children on every use. A Spanish app repeats `lang="es"` everywhere (doc-13, doc-14).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30.

- Components default to the document's language, which Lumiose knows from the layout's `<html lang>`.
- A `lang` prop on an instance still wins.
- The older components' strings move into the same label table (`packages/ui/src/locale/labels.ts`).
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The README's localisation section changes to describe the default.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- A provider component that sets the language for its subtree. Rejected.
- Keep the per-instance `lang`. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

