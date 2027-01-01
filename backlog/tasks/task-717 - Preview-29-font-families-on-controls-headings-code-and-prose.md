---
id: TASK-717
title: Preview 29 font families on controls, headings, code and prose
status: Done
assignee:
  - '@codex'
created_date: '2027-01-01T13:04:44Z'
updated_date: '2027-01-01T18:16:21Z'
field_updated_at:
  status: '2027-01-01T18:16:21.963Z'
  assignee: '2027-01-01T17:40:40.148Z'
  content: '2027-01-01T18:16:21.963Z'
labels:
  - web
  - ui
  - typography
milestone: m-20
dependencies:
  - TASK-711
  - TASK-712
references:
  - https://github.com/shadcn-ui/ui/blob/main/apps/v4/lib/font-definitions.ts
  - https://fontsource.org/fonts/pixelify-sans
  - https://fontsource.org/fonts/fraunces
  - https://fontsource.org/fonts/atkinson-hyperlegible-next
  - https://fontsource.org/docs/getting-started/variable
  - apps/web/src/components/UiPreview.stsx
  - backlog/assets/m20-theme-typography.png
  - backlog/assets/m20-theme-installed-light.png
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-110
type: feature
ordinal: 711000
workflow_history:
  - at: '2027-01-01T13:04:47Z'
    status: To Do
  - at: '2027-01-01T17:40:40Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T18:16:21Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2, 3, 4]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The shadcn Create selection provides a familiar starting point. Add Pixelify Sans for pixel lettering, Fraunces for expressive serif headings and Atkinson Hyperlegible Next for reading. A preview loaded from Google Fonts may have a different family name from the installed Fontsource face. People should see the face they will get in their app.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Cover the 26 shadcn Create families verified for M20 plus the three additions. Sans families include Geist, Inter, Noto Sans, Nunito Sans, Figtree, Roboto, Raleway, DM Sans, Public Sans, Outfit, Oxanium, Manrope, Space Grotesk, Montserrat, IBM Plex Sans, Source Sans 3 and Instrument Sans.
- [x] #2 Include Geist Mono and JetBrains Mono plus Noto Serif, Roboto Slab, Merriweather, Lora, Playfair Display, EB Garamond and Instrument Serif. Check each family against an available Fontsource package, family name, weights and styles.
- [x] #3 Offer body, heading and code choices. Headings follow body changes until explicitly set and can return to inheritance. Show a realistic article, form controls and code in both modes, with the approved type settings.
- [x] #4 Load only the fonts needed for the preview. Google Fonts stylesheet links are allowed on the editor. Check font fallback, unavailable weights, network failure and rapid switching. Other website pages and the editor controls keep their own fonts.
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
Connect the sidebar and Compare previews to the shared theme model. Check manual conflicts, keyboard editing, undo, sharing, fonts and the CSS and commands shown to users.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Checked all 29 Fontsource packages against their published styles. The browser loaded Google Fonts for Inter, Instrument Serif and JetBrains Mono and removed unused stylesheets after rapid switches. Verified fallback with blocked network access and checked local font glyphs in packed apps.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Added 29 selectable families plus system fonts. Headings follow body until overridden, and code has a separate font choice.
<!-- SECTION:FINAL_SUMMARY:END -->
