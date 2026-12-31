---
id: TASK-651
title: >-
  Field: one id for Label, Control and Error, so a caller's id keeps the label
  connected
status: Done
assignee: []
created_date: '2026-12-30T23:35:50Z'
updated_date: '2026-12-31T00:56:15Z'
field_updated_at:
  status: '2026-12-31T00:56:15.417Z'
  content: '2026-12-31T00:56:15.417Z'
labels:
  - ui
  - a11y
  - forms
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
priority: high
type: bug
ordinal: 643000
workflow_history:
  - at: '2026-12-30T23:35:52Z'
    status: To Do
  - at: '2026-12-31T00:17:28Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T00:27:36Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T00:56:15Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Field.Label and Field.Error point at `${field.id}-control` (packages/ui/src/field/field.tsx:456 and :506), but the control renders a caller's `id` first (packages/ui/src/field/context.ts:160). Setting an ordinary `id` on Field.Control, Input, Select.Root, DateField or ColorField inside a Field silently disconnects the label: the control loses its accessible name and axe reports `label` (doc-14, finding 1, reproduced in Chromium). The README promises a generated id while input.md allows the override.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Inside a Field, the Label's `for` and the Error's `for` use the control's id, whether generated or given by the caller
- [x] #2 Input, Select, DateField and ColorField controls inside a Field keep their accessible name with and without a caller's `id`
- [x] #3 Tests cover both part orders, server rendering, upgrade and an island
- [x] #4 The README and the Field and Input pages describe one id rule
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Trace control ids and server rendering order. Share one effective target across adapters, labels, errors and validation. Verify both orders in SSR, client render, hydration and a real dialog. Align the id docs and regenerate package references.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Controls register a live id getter during SSR and on browser mount, with cleanup on replacement. The label, message output and initial/reset validation use it. A group registers no single id. Combobox and Autocomplete keep their generated input ids. Direct label and output siblings are refreshed by rendered node identity before Field joins the child array. This keeps Suspense synchronous, preserves escaped attributes and runs child components once. A thenable would stream a fallback, so none is used. If a wrapper already serialized an earlier label, aria-labelledby preserves the name unless the caller gave an ARIA name, and the page script fixes for on load. Native focus in that wrapped case needs the script. ColorField uses a localized title as a low-priority fallback for a possible later label on the server.

Verified both part orders, generated and supplied ids, live id changes, control replacement, server HTML and synchronous streaming. UI suite passed 1140 tests. Twelve Chromium specs in dev and production passed 259 tests with 5 expected skips. The invite dialog passed axe, label focus and invalid input, and the island had no hydration warnings. The no-JavaScript case passed. Type checks, lint (existing warnings), docs generation and docs check passed.

Review follow-up for TASK-651 and TASK-679: an empty target marker lets the Field script discover async and Suspense controls, including late arrivals. Native labels take over from the server naming fallback after linking. Documented no-script limits for conditional, wrapped and async parts, clarified adapter ids, and switched the reusable example to useId. Restored plain radio mount/reset validation and preserved AngleSlider labels. Chromium Field/Form/Input/Select checks passed in dev and production (133 passed, one skipped).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On main: controls register their effective id (useInputId/controlLabel in packages/ui/src/field/context.ts); Field.Label, the message Field.Error and field.script.ts follow it. On the server, Field.Root re-renders only earlier Label/Error shells by identity when a later control changes the target (no HTML parsing or promises; children are compiler-memoized, checked by the reviewer). When a control has not registered yet (async component, Suspense), a marker hands the fix to the script, which also repairs dangling label for. Controls add aria-labelledby only while the label for is stale. Groups get a label without for. Cross-model review fixes: async/Suspense controls, plain radio validate on mount and reset, AngleSlider's own label, redundant aria-labelledby removed, README Ids section completed, docs example uses useId(). Without JavaScript, conditional or async label markup still needs the script for native label focus (field.md says so). Checked: 1,190 UI tests, Field/Form/Input/Select/Dialog e2e in dev and build, field-ids e2e with and without JavaScript, axe.
<!-- SECTION:FINAL_SUMMARY:END -->
