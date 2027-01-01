---
id: TASK-735
title: Make the theme editor easy to find as a standalone app
status: Done
assignee: []
created_date: '2027-01-01T19:58:19Z'
updated_date: '2027-01-01T20:11:58Z'
field_updated_at:
  status: '2027-01-01T20:11:58.256Z'
  content: '2027-01-01T20:11:58.256Z'
labels: []
milestone: m-20
dependencies: []
references:
  - backlog/assets/task-735-gallery.png
  - backlog/assets/task-735-menu-dark.png
  - backlog/assets/task-735-mobile.png
priority: high
ordinal: 734000
workflow_history:
  - at: '2027-01-01T19:58:21Z'
    status: To Do
  - at: '2027-01-01T20:02:05Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T20:11:58Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The editor is a standalone app. Its entry point blends into eleven gallery guide links and sits below the component list in the docs sidebar. On a desktop Button page it starts more than 2,100 pixels down the sidebar.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Give the editor a visible launch point on desktop and mobile, separate from the guide list.
- [x] #2 Keep shared theme and block URLs working, with clear keyboard focus and a single current destination.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Promote the editor to the site navigation and gallery header. Keep the existing route and block shortcuts, use a single active destination for nested routes, and check keyboard access, responsive layout and base paths on the site.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
The final placement approved after Q1 is immediately after UI in both menus. All nine launch checks passed in Chromium, Firefox and WebKit, including the base path. Eight site-kit checks and pnpm check passed. Checked keyboard access, narrow and short screens and menu resizing. Two separate WebKit checks remain red. The desktop docs sidebar renders inside closed details but is missing from role queries. Dark gallery contrast fails for native buttons in Form and Virtual List. The new launch links passed.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added Theme editor after UI and an Open theme editor button above the gallery. Preserved shared URLs and block shortcuts, and limited the navigation to one current link.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2027-01-01T19:58:29Z by @codex

> Where should the app launch from? Recommended placement is Theme editor beside Playground in the main navigation and mobile menu, plus a prominent Open theme editor button above the component gallery. Move the link out of the gallery guide list. Keep the existing URL and block shortcuts. The smaller alternative is an Open theme editor button on the gallery and at the top of the UI sidebar only.

Answered 2027-01-01T20:02:04Z by @codex

> Use the main navigation beside Playground, the mobile menu and a prominent gallery button. Keep existing editor links working.
<!-- SECTION:QUESTIONS:END -->
