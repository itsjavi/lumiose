---
id: TASK-686
title: Check popup placement where anchor positioning is only partly supported
status: Done
assignee: []
created_date: '2026-12-30T23:37:17Z'
updated_date: '2026-12-31T22:17:00Z'
field_updated_at:
  status: '2026-12-31T22:17:00.255Z'
  content: '2026-12-31T22:17:00.255Z'
labels:
  - ui
  - css
milestone: m-19
dependencies: []
references:
  - backlog/assets/task-686-webkit-zoom-light.png
  - backlog/assets/task-686-webkit-zoom-dark.png
  - backlog/assets/task-686-webkit-zoom-mobile.png
documentation:
  - doc-14
  - doc-16
priority: low
type: spike
ordinal: 679000
workflow_history:
  - at: '2026-12-30T23:37:20Z'
    status: To Do
  - at: '2026-12-31T13:54:14Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:57:32Z'
    checked: {ac: [2]}
  - at: '2026-12-31T22:17:00Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
packages/ui/src/placement/place.ts:15-36 turns the fallback on only when `anchor-name` is unsupported, so an engine with partial support (no position-try fallbacks or anchor visibility) may misplace popups at the edges. Suspected by doc-14, not reproduced.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The fallback checks every anchor feature the CSS uses, or the gap is documented
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Inventory anchor syntax used in placement and theme CSS. Probe Chromium and WebKit and emulate absent declarations for edge, zoom, transform, scroller and RTL checks. Verify a narrow fallback guard or document any remaining gap.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Chromium 153 and WebKit 26.6 accepted all tested anchor declarations. On the Popover page, masking position-try support before module load and disabling CSS fallbacks left Notifications clipped by 128 px at the lower corner and 159 px under 125% CSS zoom. The old script also mixed viewport and local units under CSS zoom. Placement now checks anchor names, position-anchor, anchor insets, anchor-center, named and combined flips, position-visibility and the theme anchor-size. When placing, it cancels residual CSS alignment and translates, and accounts for currentCSSZoom. Both engines now flip with a 4 px gap (5 at 125%), within 1 px of the viewport, including RTL and a transformed trigger. Inner scrolling hid and restored the popup. All 33 focused Playwright cases and 1290 UI tests passed, including the forced partial feature tests. AC 1 remains open for a naturally partial engine. Both installed engines passed the feature probes, so partial support was simulated. Firefox 155 could not find its profile folder after installation, including with a workspace profile. No-JS limits are in Popover browser support.

On main: placement checks every anchor feature the placement and theme CSS use (not only anchor-name) before trusting CSS anchor positioning, keeps leftover CSS positioning from fighting the scripted fallback, and accounts for CSS zoom. Simulating missing position-try fallbacks reproduced 128 px clipping at the edge (159 px at 125% zoom); fixed within 1 px for edges, RTL, transformed triggers and scroll containers (33 Playwright cases). popover.md says it places popups with missing or partial support. AC #1 stays open: Chromium and WebKit support every feature used, and Firefox failed to launch ("Could not find profile folder"), so no naturally partial engine was tested. Screenshot: backlog/assets/task-686-popup-rtl-zoom.png.

Linux WebKit applied 125% CSS zoom but did not expose currentCSSZoom. With position-try masked, the RTL popup extended 52 px below a 500 px viewport. Scripted placement now multiplies the computed zoom of the popup and its ancestors when that property is missing. A unit test covers nested zoom. The original WebKit placement test passed unchanged. In development and production the gap measured 4.5 px, the popup stayed in view and Escape closed it. Checked light and dark at 720 px and light at 390 px, with no console errors. The test still simulates partial anchor support. Screenshots in [light](../assets/task-686-webkit-zoom-light.png), [dark](../assets/task-686-webkit-zoom-dark.png) and [mobile](../assets/task-686-webkit-zoom-mobile.png).

AC #1 (check placement in an engine with only partial anchor positioning) is removed as out of scope by the user's decision on 2026-12-31 (decision-108): @lumiose/ui targets Baseline newly available, every major engine now supports anchor positioning fully, and older engines with partial support are not a target. The placement fallback built here stays.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Placement checks every anchor feature the placement and theme CSS use before trusting CSS anchor positioning, keeps leftover CSS positioning from fighting the scripted fallback, and accounts for CSS zoom (also where currentCSSZoom is missing). Simulated partial support is covered by 33 Playwright cases and unit tests. Checking a naturally partial engine is out of scope under decision-108 (Baseline newly available), so that criterion was removed.
<!-- SECTION:FINAL_SUMMARY:END -->
