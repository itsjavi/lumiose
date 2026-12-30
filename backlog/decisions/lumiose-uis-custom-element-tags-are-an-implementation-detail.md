---
id: decision-94
title: '@lumiose/ui''s custom element tags are an implementation detail'
date: '2026-12-30T23:31:15Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The 2026-12-30 review of @lumiose/ui (doc-13, doc-14, summary doc-15, recommendations doc-16) found that apps never write `<lu-*>` tags: none appear in 109 demo files, because components render them. Yet each component adds its tag to `JSX.IntrinsicElements`, so importing @lumiose/ui puts 29 `lu-*` tags in autocomplete. Component pages open by describing their element, its size and its script, and Styling sections use tag selectors (`lu-field:has(...)`, `lu-combobox:disabled`).

Both reviews found that the custom elements cost authors nothing in themselves, and that replacing them would lose form association, the property bridge islands use and the browser-managed lifecycle.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30.

- Keep the light-DOM custom elements (decision-62), and hide them from authors.
- The JSX tag types move to an opt-in entry, for use from other frameworks. Suggested name: `@lumiose/ui/elements`; the entry's name is approved on the task.
- The docs style parts through class props and state attributes, not tag selectors.
- One "How it works" page collects each element's properties and DOM events. Component pages link to it instead of describing their element.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- Each tag-selector hook documented today needs a class or state equivalent before it leaves the docs.
- `lu-field` and `lu-input-group` become registered elements, so every `lu-*` tag means the same thing (a technical follow-up).
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Replace the custom elements with attribute markers and one delegated runtime, or make every behavioural component an island. Rejected: more code, worse island interop, and no form association (doc-13, doc-14).
- Change only the docs and keep the tag types in autocomplete. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

