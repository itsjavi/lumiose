---
id: TASK-622
title: 'Dev server start, dev page loads and server build: cut what 0.2 to 0.7 added'
status: To Do
assignee: []
created_date: '2026-12-22T22:30:11Z'
updated_date: '2026-12-22T22:30:21Z'
field_updated_at:
  content: '2026-12-22T22:30:21.922Z'
labels:
  - performance
  - benchmark
dependencies: []
priority: medium
type: enhancement
ordinal: 614000
workflow_history:
  - at: '2026-12-22T22:30:13Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The fullstack results of 2026-12-22 (0.9.0) show Lumiose with a slower dev start and slower dev page loads than those of 2026-10-12 (96558c51, between 0.1.0 and 0.2.0), and a 40% larger server build. An A/B on one Node (26.15.1), one Vite (8.4.4) and the same app, builds alternating, confirms that Lumiose caused all of the server build growth, most of the page load growth and about a third of the start growth. Every step is a feature that shipped between 0.2 and 0.7, and each release stayed under the 20% limit of the scale gate, which compares only with the previous release. The measurements, the responsible commits and the suggested fixes are in the notes.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Dev start of the fullstack app is measurably faster than 0.9.0 in an alternating A/B, or the notes say why each suggested fix was dropped
- [ ] #2 A page with an island loads no router, i18n or server instrumentation module in dev unless the app uses it, or the notes say why it must
- [ ] #3 The duplicated template text in server output has a recorded decision: kept for its render speed, or reduced
- [ ] #4 A release can detect slow drift: the scale gate or the fullstack run also compares with an older fixed baseline, or a recorded reason why not
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
## Result

Medians, old = 96558c51 (the commit of the October results), new = v0.9.0. Source mode runs the packages from TypeScript like the benchmark does; published mode uses the npm packages 0.1.0 and 0.9.0.

| Metric | Published results | A/B, source mode | A/B, npm packages | Share of Lumiose |
| --- | --- | --- | --- | --- |
| Dev cold start | 753 to 919 ms (+166) | 444 to 503 ms (+59) | 337 to 398 ms (+61) | about 60 of 166 ms |
| Warm load of / | 21.8 to 29.7 ms (+7.9) | 24.7 to 28.1 ms (+3.4, noisy) | 21.4 to 26.7 ms (+5.3) | about half to two thirds |
| Warm load of /projects/:slug | 33.9 to 43.7 ms (+9.8) | 40.7 to 47.0 ms (+6.3, noisy) | 36.1 to 47.1 ms (+11.0) | most or all |
| Server build | 130.0 to 181.7 kB | 128.3 to 181.7 kB | 123.3 to 181.7 kB | all |

- Vite 8.3.4 to 8.4.4, everything else equal (old Lumiose): 0 to +10 ms of start in two runs, no measurable change in page loads, server build 1.5 kB smaller.
- The other roughly 100 ms of start is outside Lumiose and Vite. The A/B starts the CLI with node directly, while the harness starts it with `pnpm run`. The production server cold start, which runs neither the CLI nor Vite, also rose by 72 to 105 ms in all eight stacks between the two result files. The pinned pnpm changed from 11.25.0 to 11.29.1, and an empty script took 477 and 566 ms with them, but with a wide spread (quartiles 391 to 513 and 541 to 687 ms). The split between pnpm, Node 26.8.1 to 26.15.1 and the machine was not measured.

## Dev start by phase (npm packages, ms)

| Phase | 0.1.0 | 0.2.0 | 0.3.0 | 0.4.0 | 0.5.1 | 0.9.0 |
| --- | --- | --- | --- | --- | --- | --- |
| Node boot | 22.8 | 22.5 | 23.5 | 23.5 | 23.4 | 24.5 |
| CLI modules, Vite included | 81.2 | 80.5 | 82.8 | 81.4 | 83.6 | 81.5 |
| Dev server setup | 39.1 | 40.4 | 40.9 | 42.6 | 42.8 | 43.7 |
| Listen | 0.9 | 1.0 | 1.0 | 0.9 | 1.0 | 0.9 |
| First request | 190.9 | 209.8 | 227.8 | 226.9 | 248.0 | 250.9 |

The growth is in the first request. Vite transforms the whole server runtime for its module runner there: 50 `lumiose` modules (223 kB) in 0.1.0, 72 (400 kB) in 0.9.0. CPU profiles show the added time in `ssrTransform`, parsing and source maps, not in the scan, typegen or Lumiose plugin code. In source mode, dev server setup also grew by 9 ms.

Largest additions to those modules: `app/server/handler` (29 to 51 kB), `dom/devtools` (15 kB), `app/cache/*` (20 kB), `server/render` (11 to 19 kB), `app/server/static-files` (7 kB), `app/server/document` (3 to 10 kB), `app/router/hooks` (7 kB), `app/i18n/config` (6 kB), `server/strict-styles` (6 kB).

## Commits

The attribution is by release step and by the modules each commit added; single commits were not timed.

- 0.2: f4135721 (keyed async cache), ac9b4ced (`defineState`). Already in the October results.
- 0.3: b22b4915 (i18n routing), c68a4769 (one fetch handler, static files), 9bd0ef1f (in-place page patches: the dev client and `morph`, 3 more requests on every dev page, about 1.5 ms).
- 0.5: fb6274a8 and 4791c181 (inspector: 2 more requests and about 3.5 to 4 ms on every dev page, measured with `lumiose({ inspector: false })`), e3b4ed17 (client instrumentation: `dom/instrument` imports `app/router/hooks` and `app/server/instrumentation`, which bring `routes/href` and `i18n/config` into every island page in dev), c3990655, c46fe06a, 51cf817a, bf2c8100 (handler features).
- 0.7: 8ae15985 (`router/click`, imported by the same chain).

Requests per warm dev load: 4 to 9 on /, 29 to 46 on /projects/:slug. Production builds drop these modules: the client build grew by 3%.

## Server build

+53.4 kB from old to new with the same Vite. By release: 123.3, 142.2 (0.2), 165.3 (0.3), 179.1 (0.5.1), 181.7 kB (0.9.0).

- 13.5 kB are the 53 `_cN` concatenation helpers of f6eee545 (TASK-246): each one repeats the static text of its template, which `_sN` also holds. They gave +8% SSR renders/s.
- About 40 kB is server runtime. Growth before minification: `handler` +15.6 kB, `static-files` +6.0, `document` +5.2, `static-fs` +5.1, `server/render` +4.2, `instrumentation` +3.2, `routes/href` +2.5, `server/frame` +2.1, `i18n/config` +2.0, `serve` +1.9.
- The code of the data package did not change.

## Suggested fixes

None changes the public API or the syntax.

1. Publish the runtime without comments and extra whitespace. Tested on a copy of the 0.9.0 packages: 394 to 375 ms, about a third of the regression. It makes stack traces and stepping in the runtime harder to read unless source maps ship too. It does not help source mode, so the benchmark would not show it.
2. Keep features an app does not use out of the first request: import i18n, static files, the instrumentation and the inspector registry only when the project configures them. Not tested.
3. Break the import from `dom/instrument` to `app/router/hooks`, for example by letting the router register its current route. This removes 4 requests from island pages in dev. Not tested.
4. Load the inspector UI after the page `load` event or on first use, leaving only its shortcut and button in the first load. Upper bound: the 3.5 to 4 ms above.
5. Build the `_sN` array only where the slow path needs it, or keep the helpers for the hottest templates. Upper bound 13.5 kB; needs an SSR A/B.
6. Compare releases with a fixed older baseline as well, so gradual growth shows. Start the servers without `pnpm run` in the fullstack harness, or record the pnpm version in the results.

## Limits

One machine (Apple M1 Max), not otherwise idle; 7 to 21 alternating rounds per comparison. Old and new ran in separate processes, as a dev server start has to. The app of each version is its own copy, which differs only in route file names and one renamed import. Node 26.8.1 was not tested.
<!-- SECTION:NOTES:END -->
