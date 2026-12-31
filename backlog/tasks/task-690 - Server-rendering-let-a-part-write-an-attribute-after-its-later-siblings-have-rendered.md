---
id: TASK-690
title: >-
  Server rendering: let a part write an attribute after its later siblings have
  rendered
status: Done
assignee: []
created_date: '2026-12-31T00:36:23Z'
updated_date: '2026-12-31T16:42:43Z'
field_updated_at:
  status: '2026-12-31T16:42:43.853Z'
  content: '2026-12-31T16:42:43.853Z'
labels:
  - runtime
  - ssr
  - ui
milestone: m-19
dependencies: []
documentation:
  - doc-16
priority: low
type: feature
ordinal: 683000
workflow_history:
  - at: '2026-12-31T00:36:26Z'
    status: To Do
  - at: '2026-12-31T13:50:55Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:58:42Z'
    checked: {ac: [1, 2, 3]}
  - at: '2026-12-31T16:42:43Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
TASK-679 (Field) found that a server-rendered control cannot list Descriptions rendered after it in `aria-describedby`, and a Label written before its control cannot know an `id` given to that control: compiled templates write an element's attributes before later siblings render (packages/lumiose/src/server/ssr.ts). TASK-651 worked around the Label case by re-rendering earlier label shells by identity, which cannot reach controls already serialized inside compound parts; promise-based deferral changes streaming. A framework mechanism for deferred attributes (resolved once the enclosing component has rendered its children, without changing streaming or hydration markers) would let @lumiose/ui link parts in any order without JavaScript.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A component can write an attribute whose value is read after its synchronous siblings in the same parent have rendered
- [x] #2 Streaming, Suspense boundaries and island hydration markers are unchanged, with tests
- [x] #3 Field links Descriptions rendered after its control without JavaScript, closing TASK-679 AC #1
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Design first (notes). An internal server marker, later(get), that attr() writes as a placeholder token and the renderer replaces with attr(name, get()) when the HTML of its flush unit (the shell or one streamed Suspense boundary) is complete. No compiler change, no new hole type, no public export. Use it in Field for the control's aria-describedby, the Label's and message Error's for, the server aria-labelledby fallback and data-field-target, replacing LinkedPart/linkParts. Tests in packages/lumiose (render, streaming, islands) and packages/ui (server HTML in both orders, wrappers, async, Suspense), Field e2e with and without JavaScript; docs.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Design (before coding). Where: the value is read when the HTML of the unit that contains it is final, not at the enclosing template's join. Compiled templates join attribute holes as strings (the _cN fast path, doc-2 §3), and a control's start tag is already a string inside its own component's HTML when its later siblings render, inside any wrapper or compound part. So attr(name, value) with value a Later (lumiose/internal/server/later.ts, a dependency-free class so universal UI code can import it) returns a token string: a per-render random prefix (private-use char + 16 hex chars from crypto.getRandomValues, created on first use) + index + terminator, and records () => attr(name, settle(value), custom) on the RenderState. The renderer replaces tokens in the shell HTML and head (completeShell, after inlining) and in each streamed boundary's HTML when it is ready (streamBoundary), before anything is emitted. Each value is computed once and reused if the same HTML appears twice. Without a render frame (attr() called directly) the value is read at once. Why not at the join: the join sees only the control's own template; a scope API (an enclosing component resolving its children) would need the components to opt in, and still miss HTML a wrapper or a streamed boundary holds; promises would make an otherwise synchronous Suspense boundary stream its fallback (TASK-651). Semantics: values are read after everything else in the same unit has rendered, async components included (the shell waits for them already). Limit: a value in the shell cannot see what a streamed boundary renders later (the token is resolved when the shell is sent); the Field script keeps handling that case. Escaping and safe URLs: the replacement is attr() itself, so escaping, booleans, null omission and safeAttrValue are unchanged. The prefix is random per render, so user text cannot forge a token. class and style values do not take a Later. Streaming, Suspense and hydration markers: the tokens sit inside start tags and are replaced before a chunk leaves; flush points and markers are untouched. Hydration: no change, the client never sees a Later (UI code calls later() only when isServer) and computes the same value reactively. Cost: one typeof object branch already in attr(); one undefined check per shell and per streamed unit when no Later was written.

Implemented as designed. packages/lumiose/src/server/later.ts: Later, later(get) (typed as the value) and settle(). attrs.ts: attr() (and so spreadAttrs) writes a placeholder for a Later and records () => attr(name, settle(value), custom) on RenderState.later; resolveLater() replaces the placeholders, each value read once (HTML rendered twice repeats it). render.ts resolves the shell HTML and the head in completeShell (after inlining) and each streamed boundary in streamBoundary when it is ready; a value that throws fails the render in the shell, or keeps the boundary's fallback and goes to onError in a chunk. No compiler change, no public export (UI imports lumiose/internal/server/later.ts, as it does core/owner.ts). Field (packages/ui/src/field): describedBy(), the Label's for, the message Error's for, controlLabel()'s server aria-labelledby fallback and data-field-target are read once rendered (onceRendered() in context.ts: later() on the server, the value at once in the browser). LinkedPart and linkParts are gone. controlLabel adds aria-labelledby only when the Label was written with another for (the Label records field.labelFor), which now happens only when the control streams in a later Suspense boundary than its label; data-field-target is written only then (a Label or message Error exists and no control registered when the field's unit completed). Docs: field.md (the parts link in any order; only later streamed boundaries wait for the script), accessibility.md known gap removed, llms-full.txt regenerated. Tests: packages/lumiose/src/server/later.test.ts (13: later siblings, wrappers and lists, async siblings, synchronous Suspense inline, streamed output identical but for the boundary's own value, renderToString reading after boundaries, island markers and records identical, escaping/omission/safe URLs/booleans, spreads and custom elements, read once, outside a render, forged-looking text, errors in shell and chunk); lumiose server+app suites 843 passed; UI suite 1286 passed (ids.test.tsx: wrapped label to a caller id with no marker or aria-labelledby, every Description in any order and wrapper, async control linked on the server, streamed control marked and named by aria-labelledby; field.test.tsx: a Description after the control is listed). Field/Form Chromium e2e in dev and build: 119 passed, 1 skipped (an existing dev-only skip); field-ids now checks a wrapped label before a control with its own id and a later Description, with and without JavaScript, and its island hydration shows no LUM4006. Typecheck of lumiose and @lumiose/ui, oxlint and oxfmt on the changed files, UI docs:check and CLI docs tests passed. Not changed: a group's label after the group (labelledBy at render time) and ColorField's title fallback for a later label; doc-2 §3 does not mention that attr() takes a Later.

SSR sanity A/B (pnpm --filter @lumiose/bench-ssr ab d58c3367, 3 passes x 16 rounds): working tree -0.3% (quartiles -2.9% to +2.3%), same as the same-build control (-0.3%, -2.3% to +3.0%): no difference beyond noise. The machine was loaded (load average 8 to 11.7 on 10 CPUs), so this only rules out a large change.

Review follow-up. Unfinished SSRHtml rejects JSON serialization before its placeholder can be copied into an attribute, JSON script or island prop. Settling during serialization would read before later siblings render. The token also breaks under attribute, text, script and JSON escaping. A render caches both successful and throwing reads by Later identity, including nested values. A boundary resolves attributes at placement, after all siblings when inlined. The instrumentation promise includes resolution and reports the resolved HTML or the error. A cancelled shell skips completion. The typed server contract and doc-2 §3 explain the opaque string hole. No compiler import, hydration marker or public API added.

Field registrations capture which ErrorBoundary or Suspense branch reaches the output, including ancestors. Surviving descriptions and messages retain their actual ids across gaps. The script follows pending ranges through control replacement and later descriptions. RadioGroup and CheckboxGroup now take a later label in the same output too. Updated the components reference, Field page and generated docs.

Verification after review. Server, app and DOM suites passed 1,131 tests. Added a successful instrumentation case afterward and checked it with both failure paths (3 passed). UI passed 1,313 tests plus the generated size assertion on a targeted run after docs regeneration. Five focused compiled Field cases passed after final edits, including two new cases for inlining and surviving messages. Chromium Field and Form suites in dev and production, with and without JavaScript, passed 121 and skipped one existing dev-only asset check. A parser gate held real streamed templates until Field upgraded. Both typechecks, docs checks, 16 CLI docs tests, formatting and lint passed (existing lint warnings). SSR in-process A/B against 465e1026, 3 passes of 16 rounds, median -2.4% versus same-build control -2.1%, too noisy to infer a change. No full repository check or other browsers in this run. All three ACs remain checked.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
An internal server mechanism (packages/lumiose/src/server/later.ts, no public API): `later(get)` passed to attr() writes a per-render placeholder that the renderer resolves once its unit's HTML is complete (the shell before sending, a streamed boundary when ready, inlined boundaries after all siblings), through attr() itself, so escaping, safe URLs and booleans are unchanged; flush points, Suspense, island markers and hydration are unchanged. Cross-model review fixes: unfinished SSR nodes reject JSON serialization (no placeholder leaks into attributes, scripts or island props); inlined boundaries wait for all siblings; results and failures are cached per render; aborted shells skip resolution; instrumentation sees resolved HTML or the rejection. doc-2 §3 states the contract. Checked: 1,275 lumiose tests incl. later.test.ts, 1,316 UI tests, typechecks; SSR A/B within noise (−2.4% vs −2.1% same-build control).
<!-- SECTION:FINAL_SUMMARY:END -->
