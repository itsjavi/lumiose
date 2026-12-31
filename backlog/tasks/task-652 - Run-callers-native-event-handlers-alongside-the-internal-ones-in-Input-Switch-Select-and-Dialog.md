---
id: TASK-652
title: >-
  Run callers' native event handlers alongside the internal ones in Input,
  Switch, Select and Dialog
status: Done
assignee: []
created_date: '2026-12-30T23:35:52Z'
updated_date: '2026-12-31T00:52:21Z'
field_updated_at:
  status: '2026-12-31T00:52:21.341Z'
  content: '2026-12-31T00:52:21.341Z'
labels:
  - ui
  - dx
  - bug
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
priority: high
type: bug
ordinal: 644000
workflow_history:
  - at: '2026-12-30T23:35:54Z'
    status: To Do
  - at: '2026-12-31T00:20:40Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T00:29:42Z'
    checked: {ac: [1, 2, 3, 4]}
  - at: '2026-12-31T00:52:21Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Input sets its own `on:input` after spreading the caller's props (packages/ui/src/input/input.tsx:57-67), so a caller's typed `on:input` is silently dropped. doc-14 (finding 7) found the same for Switch `on:change`, Select.Root `on:change` and Dialog.Popup `on:toggle`. Validation or analytics handlers disappear without an error.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 A caller's `on:input`, `on:change` and `on:toggle` run together with the internal handlers of Input, Switch, Select and Dialog
- [x] #2 Every other part that spreads props and then sets an `on:*` handler is checked and fixed the same way
- [x] #3 Tests cover a caller's handler and the component's callback firing on the same event
- [x] #4 The order of the two handlers is documented where it matters
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Inventory every part that sets an on:x / onX handler after spreading the caller's props (scan of packages/ui/src).
2. Add chained(caller, own) to packages/ui/src/batched.ts: caller's handler first, then the part's, in one batch(); the part's always runs (try/finally).
3. Apply it at every inventoried site, reading the caller's handler from rest["on:x"] (a string-key destructure is miscompiled, see notes).
4. DOM tests: a table of parts (server page and island) where a caller's on:x and the component's callback both run once, caller first.
5. Docs: README Parts section + Input page (on:input vs onValueChange order); regenerate llms.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Inventory (TASK-652, step 1): every element in packages/ui/src that sets an on:x handler after spreading the caller's props. 70 sites; Pagination.Link's onClick already composed the caller's, so 69 sites in 38 components were fixed. Every key is caller-passable: intrinsic props accept any on:${string} (jsx-runtime LumioseProps).

- accordion: on:toggle
- angle-slider: on:input, on:change
- autocomplete: on:input, on:openchange
- avatar: on:loadingstatuschange
- checkbox-group: on:change
- checkbox: on:change
- clipboard: on:statuschange, on:input
- collapsible: on:toggle
- color-field: on:input, on:change
- combobox: on:change, on:openchange
- command: on:input, on:openchange, on:itemselect, on:itemselect, on:itemselect
- date-field: on:input
- dialog: on:toggle
- editable: on:editchange, on:valuecommit, on:valuerevert, on:input, on:input
- field: on:input, on:change, on:focusout
- file-upload: on:fileschange, on:fileaccept, on:filereject
- inline-autocomplete: on:openchange, on:triggerchange, on:querychange, on:itemselect
- input: on:input
- marquee: on:pausedchange, on:loopcomplete
- menu: on:checkedchange, on:checkedchange
- number-field: on:input, on:change
- otp-field: on:input, on:valuecomplete, on:valueinvalid
- password-field: on:visiblechange, on:input
- popover: on:toggle, on:toggle
- preview-card: on:toggle
- radio-group: on:change
- scroll-area: on:atbottomchange
- select: on:change
- slider: on:input, on:change
- splitter: on:sizeschange, on:collapsedchange
- steps: on:stepchange, on:stepcomplete
- switch: on:change
- tabs: on:valuechange
- textarea: on:input
- toast: on:close
- toggle-group: on:valuechange
- toggle: on:click, on:pressedchange
- tooltip: on:toggle

Not affected: Menu.Root, ContextMenu.Popup and NavigationMenu.Root set on:openchange / on:valuechange on a host that takes no caller props; Drawer and Form pass callbacks, not element handlers. No part sets a delegated onX after a caller spread, and no part sets a handler before one (both scanned). No part destructures a caller handler without calling it (Pagination.Link calls its onClick).

Fix: chained(caller, own) in packages/ui/src/batched.ts runs the caller's handler, then the part's, in one batch(); the part's runs in a finally, so a throwing caller handler doesn't leave the part's state behind the element (the error still propagates). No cancellation API was added. Toggle's own on:click already returned on event.defaultPrevented, so a caller's on:click preventDefault() now cancels a standalone Toggle's press (documented on toggle.md).

Compiler finding: destructuring a string key, ({ "on:input": onInput, ...rest }), compiles to props.on:input, which is invalid JavaScript. So the parts read the caller's handler as rest["on:x"] (typed as the element's handler). The modal Popover casts rest to dialog props for it, as its spread already does.

Evidence (6f49e7c5, 48a51de3):
- packages/ui/src/caller-handlers.dom.test.tsx: 11 parts table-driven (Input, Textarea, Switch, Checkbox, Select, RadioGroup, Dialog.Popup, Collapsible, Accordion.Item, Toggle, Avatar.Image): caller's on:x and the callback each run once, caller first. Also: no caller handler, one batch (one render, DOM current on return), a throwing caller handler (part's still runs, error propagates), a caller handler that changes, and a Toggle on:click preventDefault() cancelling the press. 15 of the 16 fail with the caller's handler dropped.
- examples/ui-e2e /caller-handlers + e2e/caller-handlers.e2e.ts: a hydrated island with Input, Switch, Select, Dialog and Tabs (script-enhanced <lu-tabs>); passes in dev and build, fails in dev with the caller's handler dropped. No LUM console warnings.
- pnpm --filter @lumiose/ui test: 151 files, 1144 tests passed. typecheck clean; pnpm lint: no errors (pre-existing warnings only); docs:gen + docs:check clean; compile.test.ts 110 passed.
- Existing ui-e2e specs of the 38 changed components plus form, disabled-fieldset and number-otp-review, dev project: 533 passed, 25 skipped (build-only and other-browser tests), 0 failed. Not run: the build project for those specs, Firefox and WebKit.
- Docs: README Parts (order), input/textarea/switch/checkbox/select/dialog/toggle pages; llms-full.txt regenerated.
- Not run: pnpm check (left to integration), as asked.

Review fixes (5f4ce708, 457ce339, 5d5de4d0, ad50fc50, 473afef6):
1. Grouped Toggle cancellation: the ToggleGroup script asks every toggle a press changes (the pressed one, then the ones a one-at-a-time group releases) before changing any; one no keeps them all and fires no valuechange. A grouped Toggle no longer reports onPressedChange from pressedchange: ToggleGroup's valuechange handler reports each changed toggle (pressed before released, then onValueChange), through ToggleRecord.report. Tests: toggle-group.dom.test.tsx (cancelled press keeps bind:pressed, aria-pressed and the value; a no on the release cancels the switch; report order) and toggle-group.script.dom.test.ts (ask before change, all or nothing). These 4 fail on the previous code.
2. chained keeps this: a regular function calling both handlers with the element as this. Test in caller-handlers.dom.test.tsx (fails on the previous helper).
3. Toast veto: a managed Root leaves a close a caller cancelled alone, and sets data-ending-style when its manager takes over; the script reads a cancelled close without data-ending-style as a veto: it leaves the closing set, resets a swipe, keeps the timer stopped. Tests for an unmanaged and a managed toast (both fail on the previous code). toast.md documents it.
4. Both handlers throw: AggregateError([caller's, part's]) with the part's as cause; one throwing rethrows that one. Tests.
5. README Parts: the one-batch order is scoped to native on:x; a delegated onInput runs at the document in its own batch.
Checks: @lumiose/ui 152 files / 1165 tests passed; typecheck clean; lint: no errors or new warnings; docs:gen + docs:check clean (catalog.json now lists Toast.Root on:close); e2e toggle, toast, toolbar, caller-handlers in dev and build: 99 passed, 3 skipped, 0 failed.
Agreed, not done now: spread.ts leaves listeners on detached nodes that something else still holds (runtime behaviour from before this task); a caller that switches its onValueChange during the event changes the callback for that same event, since the part reads the prop when it calls it.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On main: `chained(caller, own)` (packages/ui/src/batched.ts) runs a caller's handler first, then the part's, once each in one batch, with the element as `this`; if both throw you get an AggregateError (caller's then part's). Applied at 69 places in 38 components (inventory in the notes). Cross-model review fixes: a ToggleGroup press is all or nothing (a cancelled `pressedchange` changes nothing; onPressedChange fires after the press), a vetoed toast close can be asked again (managed toasts respect the veto too), and README scopes the one-batch order to native on:x props. Checked: 1,165 @lumiose/ui tests, caller-handlers DOM tests and a hydrated-island e2e (dev and build), the e2e specs of the 38 changed components (533 passed), toggle/toast/toolbar/caller-handlers e2e after the fixes (99 passed), typecheck, lint, docs:check. Follow-ups: TASK-691, TASK-692; spread.ts detached-node listeners noted in the task.
<!-- SECTION:FINAL_SUMMARY:END -->
