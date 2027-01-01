---
id: TASK-717
title: Preview 29 font families on controls, headings, code and prose
status: To Do
assignee: []
created_date: '2027-01-01T13:04:44Z'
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
documentation:
  - packages/ui/DESIGN.md
decisions:
  - decision-110
type: feature
ordinal: 711000
workflow_history:
  - at: '2027-01-01T13:04:47Z'
    status: To Do
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The shadcn Create selection provides a familiar starting point. Add Pixelify Sans for pixel lettering, Fraunces for expressive serif headings and Atkinson Hyperlegible Next for reading. A preview loaded from Google Fonts may have a different family name from the installed Fontsource face. People should see the face they will get in their app.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Cover the 26 shadcn Create families verified for M20 plus the three additions. Sans families include Geist, Inter, Noto Sans, Nunito Sans, Figtree, Roboto, Raleway, DM Sans, Public Sans, Outfit, Oxanium, Manrope, Space Grotesk, Montserrat, IBM Plex Sans, Source Sans 3 and Instrument Sans.
- [ ] #2 Include Geist Mono and JetBrains Mono plus Noto Serif, Roboto Slab, Merriweather, Lora, Playfair Display, EB Garamond and Instrument Serif. Check each family against an available Fontsource package, family name, weights and styles.
- [ ] #3 Offer body, heading and code choices. Headings follow body changes until explicitly set and can return to inheritance. Show a realistic article, form controls and code in both modes, with the approved type settings.
- [ ] #4 Load only the fonts needed for the preview. Google Fonts stylesheet links are allowed on the editor. Check font fallback, unavailable weights, network failure and rapid switching. Other website pages and the editor controls keep their own fonts.
<!-- AC:END -->
