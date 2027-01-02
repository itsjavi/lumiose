---
id: TASK-601
title: >-
  Upgrade Playwright past 1.63: Chromium 158 opens a customizable select on a
  label click, Firefox 159 crashes
status: Done
assignee: []
created_date: '2026-11-10T16:56:00Z'
updated_date: '2027-01-02T11:09:44Z'
field_updated_at:
  status: '2027-01-02T11:09:44.183Z'
  assignee: '2026-12-22T03:56:50.547Z'
  content: '2027-01-02T11:09:44.183Z'
labels:
  - ui
  - e2e
dependencies: []
references:
  - backlog/assets/task-601-menu-light.png
  - backlog/assets/task-601-menu-dark.png
modified_files:
  - apps/web/package.json
  - benchmarks/custom-elements-everywhere/package.json
  - benchmarks/fullstack/harness/package.json
  - examples/islands-e2e/package.json
  - examples/spa-router-e2e/package.json
  - examples/ssg-spa-e2e/package.json
  - examples/ssg-travel-journal/package.json
  - examples/ssr-auth/package.json
  - examples/ssr-bookshelf/package.json
  - examples/ssr-i18n-i18next/package.json
  - examples/ssr-i18n-paraglide/package.json
  - examples/ssr-realtime/package.json
  - examples/ssr-styles-e2e/package.json
  - examples/ui-e2e/package.json
  - examples/vite-counter/package.json
  - packages/cli/package.json
  - packages/site-kit/package.json
  - packages/ui/package.json
  - pnpm-lock.yaml
  - docs/maintenance/log.md
  - examples/ui-e2e/e2e/menu.e2e.ts
  - packages/ui/src/menu/menu.script.ts
  - packages/ui/docs/menu.md
  - packages/ui/docs/menubar.md
  - packages/ui/docs/context-menu.md
  - packages/ui/docs/llms-full.txt
priority: medium
ordinal: 593000
workflow_history:
  - at: '2027-01-01T12:25:16Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T13:26:32Z'
    from: In Progress
    status: To Do
  - at: '2027-01-02T09:53:43Z'
    from: To Do
    status: In Progress
  - at: '2027-01-02T11:09:44Z'
    from: In Progress
    status: Done
    checked: {ac: [1]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Playwright 1.65.0 (Chromium 158.0.8127, Firefox 159.0) broke two things in examples/ui-e2e, so TASK-599's upgrade was rolled back to 1.63.0. Both reproduce locally.

1. Chromium 158: a click on a <label for> of a customizable select (appearance: base-select) now opens the picker and focuses an option, where it used to focus the select only. e2e/select.e2e.ts:136 asserts the old behaviour. Decide whether @lumiose/ui follows the browser or keeps the old behaviour, then update the test and docs.
2. Firefox 159 (Playwright build 1572): the page crashes in drawer.e2e.ts:207 (touch swipe), the tooltip and popover-hover-modal axe tests, select.e2e.ts:173, and most of virtualizer.e2e.ts and virtual-components.e2e.ts. Find what crashes it (a browser bug or something in @lumiose/ui) and whether release Firefox is affected.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 ui-e2e passes in Chromium, Firefox and WebKit on the newest Playwright
- [x] #2 The label-click behaviour of a customizable select is decided and documented
- [x] #3 The cause of the Firefox crashes is recorded, with an upstream report proposed if it is a browser bug
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Update all exact Playwright pins and the lockfile to 1.66.1, preserving the UI peer range.
2. Check the Firefox role selector repro first. Run the CI browser suites sequentially and investigate the WebKit select failure in the maintenance log with standalone HTML.
3. Run pnpm check and record results. Leave AC #1 open if a browser bug blocks the upgrade.

4. Recheck TASK-731 in full Linux browser runs, include the M20 site suites on Chromium and run the packed app smoke tests.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Solo takeover by Lux (standalone session, user request 2026-11-11).

Firefox: an upstream bug in Playwright 1.65.0's Firefox build (159.0, build 1572), with no Lumiose code involved. Minimal reproduction: page.setContent('<h2 id=h>People</h2><ul aria-labelledby=h><li>a</li></ul>'), then getByRole('list', { name: 'People' }).count(), then getByRole('list', { name: 'People' }).locator('li').evaluateAll(...) crashes the page. Either call alone is fine, and aria-label instead of aria-labelledby is fine. Playwright 1.66.0-alpha-2026-11-10 (Firefox build 1575) does not crash, so it is fixed upstream and needs no report. Release Firefox is not shown to be affected: the trigger is Playwright's role selector.

Chromium 158: the label click is the browser's own behaviour for a native select; @lumiose/ui has no code for it. Decision: follow the browser. e2e/select.e2e.ts:136 now accepts both (focus only, or picker open with focus on the selected option, closed again by Escape) and passes on Chromium 153 (Playwright 1.63) and 158 (1.65); packages/ui/docs/select.md says so.

Blocked: AC #1 waits for a stable Playwright 1.66. Then bump @playwright/test in every package.json and run ui-e2e in Chromium, Firefox and WebKit. Playwright stays on 1.63.0 until then.

Playwright 1.66.1 (c78ee9c7) updates all 18 exact @playwright/test pins and the lockfile. The UI peer stays at >=1.50.0 <2. CI reads the installed version for its browser cache keys and the contributor guide uses a Docker version placeholder. Firefox 162.0.1 (build 1589, macOS) passed the standalone aria-labelledby repro above. The list count returned 1 and evaluateAll returned ['a'] without a page crash.

Chromium 161.0.8219.4 (macOS), examples, passed / failed / skipped. The smoke subset is included once. The existing label-click test passed in dev and build.

| Suite | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| vite-counter (smoke) | 10 | 0 | 4 |
| islands-e2e (smoke) | 10 | 0 | 0 |
| spa-router-e2e | 38 | 0 | 0 |
| ssg-spa-e2e | 19 | 0 | 1 |
| ssg-travel-journal | 17 | 0 | 0 |
| ssr-auth | 6 | 0 | 0 |
| ssr-bookshelf | 17 | 0 | 0 |
| ssr-i18n-i18next | 5 | 0 | 0 |
| ssr-i18n-paraglide | 5 | 0 | 0 |
| ssr-realtime | 9 | 0 | 1 |
| ssr-styles-e2e | 10 | 0 | 0 |
| ui-e2e (dev and build) | 1902 | 0 | 36 |

Chromium 161.0.8219.4 (macOS), apps/web across static and dev, 256 passed, 0 failed, 4 skipped. pnpm pack:check --smoke passed for 16 packages, including both Chromium tests in dev and build (4 passed, 0 failed, 0 skipped).

Firefox 162.0.1 (Linux, Playwright 1.66.1 Noble image), ui-e2e production build, 836 passed, 0 failed, 133 skipped. No page crashes.

Blocked on WebKit 27.2 (build 2413, Linux, Playwright 1.66.1 Noble image). The ui-e2e production build had 834 passed, 12 failed and 123 skipped. Each browser ran sequentially. No retries, new skips, timeout changes or component workarounds.

**Select, 10 failures.** Seven in `select.e2e.ts` and three in `testing.e2e.ts` (pointer, keyboard and no-JS `chooseOption`). Standalone repro with no Lumiose code, in a WebKit page:

```js
await page.setContent(
  '<style>select,::picker(select){appearance:base-select}</style>' +
  '<select><button><selectedcontent></selectedcontent></button>' +
  '<option>Apple</option><option selected>Pear</option><option>Lemon</option></select>'
)
await page.locator('selectedcontent').evaluate(el => [el.innerHTML, el.innerText])
```

WebKit inserts all three option elements into `selectedcontent`, including the two unselected options. The rendered text is still Pear. Chromium 161 inserts just the text Pear. In WebKit the copies duplicate role matches, introduce zero-size targets and make the island's textContent read FreeProTeam instead of Team. This reproduces upstream without the component.

**Date Field, 1 failure.** `date-field.e2e.ts:51` sees no outer outline. The same thing happens on a plain input after Tab and after programmatic focus. The keyboard case matters for accessibility.

```js
await page.setContent(
  '<style>div:has(:focus-visible){outline:2px solid}input:focus-visible{outline:none}</style>' +
  '<a href="#">Start</a><div><input type=date value=2026-05-01></div>'
)
await page.locator('a').focus()
await page.keyboard.press('Tab')
await page.locator('input').evaluate(i => [
  i.matches(':focus'), i.matches(':focus-visible'), getComputedStyle(i.parentElement).outlineStyle
])
```

WebKit returns `[true, false, "none"]` even after two animation frames. The fixture gives the same result. Released Safari was not tested.

**Menu, 1 failure.** `menu.e2e.ts:620` is intermittent. At 640 × 400 on /menu, focus Actions, press Enter, wait for Rename to take focus, then press End. Delete takes focus but its bottom edge can stay at 549.67px while the menu ends at 400px and scrollTop stays 0. In a successful probe scrollTop was 151 and the bottom edge was 398.67px. A standalone anchored popover scrolled correctly. The root cause is still open.

Leave AC #1 unchecked. Keep the 1.66.1 changes on the task branch for investigation. Check both standalone repros and the Menu case again with a newer WebKit before merging.

Final local check passed once with pnpm check, including the compiler build, type checks, lint, example formatting, Vitest, script tests, size and Rust tests. GitHub-hosted CI, Linux Chromium and Windows smoke remain unverified.

2027-01-01 (orchestrator): the 1.66.1 bump stays off main; only these notes and the maintenance log landed. Back to To Do: it waits for a Playwright release with a newer WebKit, then re-run ui-e2e in all three browsers and look at the Menu scroll failure again (menu.e2e.ts:620) if it still appears.

2027-01-01 (orchestrator): what Lumiose can do about the WebKit 27.2 failures. Probed with Playwright 1.66.1 on macOS and in the Linux Noble image.

Select: not a WebKit bug to wait out. WebKit implements a proposed spec change: whatwg/html#13410 (draft) gives a single select's selectedcontent a clone of every option, with its selectedness, showing only the checked clone (WebKit PRs 81436 and 84513, behind the HTMLEnhancedSelectAlwaysCloneOptionsIntoSelectedContent flag, on in this build). select.options, selectedIndex, value and FormData stay correct; option:checked counts 2, role queries find the clone inside the trigger's button, and textContent includes every clone. It also changes the look: the visible clone takes the theme's item geometry (.lu-select :where(option) in themes/default.css), so the /select Fruit trigger is 124x48 instead of 124x34 with the content shifted. A reset of min-block-size, padding, gap and border-radius for selectedcontent options brings it back to 124x34 in WebKit and changes nothing in Chromium. Fixes on our side: keep the item geometry off selectedcontent clones; scope chooseOption (@lumiose/ui/testing) and the e2e queries to option:not(selectedcontent *), which gives one match in Chromium 161, Firefox 162 and WebKit 27.2.

Date Field: WebKit 27.2 never matches :focus-visible on type=date, time or datetime-local, by Tab or click (month and text do on click); :focus matches. Chromium 161 and Firefox 162 match :focus-visible on those inputs on click as well as Tab, so using :focus for them in date-field.css (and .lu-input of those types) fixes WebKit without a visible change elsewhere. No WebKit bug report found for it.

Menu: menu.e2e.ts:620's scenario did not fail in 40 isolated runs on macOS WebKit 27.2 or 60 in the Linux image (Delete scrolled into view each time). It needs the suite's load or timing to appear; no change proposed until it reproduces.

2027-01-02 (orchestrator): the Select and Date Field fixes above landed with TASK-731 (33819a80): picker styles, chooseOption and the ui-e2e select queries skip selectedcontent copies, and DateField, Input and Input Group use :focus for native date and time inputs. Menu code is unchanged. Still open: the bump (1.66.1 is still the newest release; the same 18 pins; redo it on the current lockfile instead of cherry-picking c78ee9c7) and a full run of every suite, including the M20 apps/web suites that have not run on Chromium 161.

2027-01-02, after TASK-731. Rebuilt the Playwright 1.66.1 update from the current lockfile with pnpm (5121191b). All 18 exact pins changed. The UI peer stays at `>=1.50.0 <2`. CI keys already use the installed version and the contributor guide uses a Docker image placeholder. The standalone Firefox role selector repro above returned one list and `['a']` on Linux Firefox 162.0.1 without crashing.

Chromium 161.0.8219.4 on macOS, one suite at a time. Both smoke examples ran once.

| Suite | Passed | Failed | Skipped |
| --- | ---: | ---: | ---: |
| vite-counter (smoke) | 10 | 0 | 4 |
| islands-e2e (smoke) | 10 | 0 | 0 |
| spa-router-e2e | 38 | 0 | 0 |
| ssg-spa-e2e | 19 | 0 | 1 |
| ssg-travel-journal | 17 | 0 | 0 |
| ssr-auth | 6 | 0 | 0 |
| ssr-bookshelf | 17 | 0 | 0 |
| ssr-i18n-i18next | 5 | 0 | 0 |
| ssr-i18n-paraglide | 5 | 0 | 0 |
| ssr-realtime | 9 | 0 | 1 |
| ssr-styles-e2e | 10 | 0 | 0 |
| ui-e2e dev | 938 | 0 | 34 |
| ui-e2e build | 970 | 0 | 2 |
| apps/web static | 310 | 0 | 4 |
| apps/web dev | 4 | 0 | 0 |

The static total includes all 21 theme-editor tests and six each in account-blocks, blocks and studio-blocks. The Select label click, native date and time focus ring and Menu scrolling at 200% zoom passed in both UI projects.

Linux production runs in the Playwright 1.66.1 Noble image, one browser at a time. Firefox 162.0.1 passed 839, failed 0 and skipped 133. WebKit 27.2 (build 2413) initially passed 848, failed 1 and skipped 123. All eleven Select and Date Field failures from before TASK-731 passed.

The failure was `menu.e2e.ts:620`, the 200% zoom check. After End, Delete kept focus. A scroll event showed the menu at 151 px with Delete's bottom at 398.67 px. The next event showed 0 px and 549.67 px. The menu's client height stayed 201 px, so ResizeObserver never saw a size change. Disabling the observer's scrollIntoView did not prevent the reset. Fixed insets and a fixed height avoided it.

Standalone repro without Lumiose, in a Playwright page at 640 × 400:

```js
await page.setContent(`<!doctype html><style>
body { margin: 0 }
#a { anchor-name: --a; margin-top: 160px; height: 34px }
#p { inset: auto; margin: 0; position-anchor: --a; top: calc(anchor(bottom) + 4px);
  left: 0; position-try-fallbacks: --fit; overflow: auto; padding: 0; border: 1px solid }
@position-try --fit { bottom: 0; top: calc(anchor(bottom) + 4px); height: auto }
#p button { height: 32px; display: block; width: 120px }
</style><button id=a>Actions</button><div id=p popover=manual>${'<button>item</button>'.repeat(11)}</div>`)
await page.evaluate(async () => {
  const frame = () => new Promise(requestAnimationFrame)
  const p = document.querySelector('#p'), item = p.lastElementChild
  const state = () => [p.clientHeight, p.scrollTop, item.getBoundingClientRect().bottom]
  p.showPopover()
  await frame()
  await frame()
  item.focus()
  await frame()
  await frame()
  const before = state()
  p.style.paddingLeft = '1px'
  await frame()
  await frame()
  return [before, state()]
})
```

Recomputing the CSS anchor fallback after the padding change took WebKit and Chromium from `[200, 152, 399]` to `[200, 0, 551]`. Firefox kept the original values. A fixed top and bottom with no anchor or fallback preserved the scroll position in all three engines.

Menu now handles a reset to the top during keyboard navigation, alongside the existing resize handling. Wheel, pointer presses and Page Up or Page Down allow intentional scrolling. The regression test forces another layout after End and checks that a wheel scroll can still return to the top. An earlier experimental IntersectionObserver missed two consecutive resets before it could report the item visible again. The final scroll handler passed 16 rapid layout probes at 390 px in Linux WebKit.

In the production fixture at 640 and 390 px, Chromium and WebKit kept Delete focused with its bottom at 398.67 px. Enter on disabled Delete left the menu open. A simulated wheel scroll stayed at the top, keyboard navigation resumed, and Escape returned focus to Actions. No browser errors or hydration warnings. Screenshots from Chromium: [light](../assets/task-601-menu-light.png) and [dark](../assets/task-601-menu-dark.png). WebKit's screenshot capture itself triggered layout, so the WebKit checks used DOM geometry.

After 021efef1, the full Linux WebKit 27.2 production run passed 849, failed 0 and skipped 123. The affected Menu, Menubar and Context Menu suites passed in Chromium dev (57 passed, 0 failed, 2 skipped), Chromium build (59 passed, 0 failed, 0 skipped) and Linux Firefox (59 passed, 0 failed, 0 skipped). No retries, new skips or timeout changes. Removed the obsolete Playwright hold from the maintenance log.

Final checks passed. pnpm pack:check --smoke checked 16 packages and the packed app in Chromium 161.0.8219.4 (two tests in each of dev and build, 4 passed, 0 failed, 0 skipped). The docs checks passed for lumiose, @lumiose/ui and @lumiose/stsx. pnpm check passed once, including 3,873 Vitest passes, one expected failure, two skips, 54 script tests, size checks and Rust workspace tests. The recursive type check and lint included the evals sources. No evaluation or validate run. No Rust changes. Hosted CI, Linux Chromium, Windows and released Safari were outside this run.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Upgraded Playwright to 1.66.1 across 18 manifests and regenerated the lockfile. Verified TASK-731 in Linux WebKit and fixed Menu losing the focused item when CSS anchor layout resets scrolling. All requested suites passed on Chromium 161, Firefox 162 and WebKit 27.2 with existing skips. The packed app, docs checks and pnpm check passed.
<!-- SECTION:FINAL_SUMMARY:END -->
