---
id: decision-113
title: Share reusable UI blocks across the theme editor, gallery and component docs
date: '2027-01-01T16:50:29Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
A person choosing a theme needs to see a full task, including forms, feedback and navigation. The existing component gallery covers individual primitives. Maintaining separate examples for the editor, docs and an app would let their behaviour and styling drift apart.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
Use reusable blocks built from Lumiose UI for the theme editor’s examples. Each block gives someone a realistic task they can complete with local sample data. Start with a typical application workspace with collapsible sidebars. The app’s panels belong to the example and operate independently of the editor controls.

Use the same block source in the editor and a Blocks gallery, and make the relevant blocks discoverable from component documentation. Let people preview the example, inspect and copy its working code, and see which components and setup it needs. Keep the existing component gallery for individual controls.

In Compare, show the same task and data in light and dark. Keep user edits and selections in sync. Let people operate each example with its own keyboard focus and dismissible overlays.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
The preview must work in an app without the editor or website styles. Exercise the components in context and count distinct primitives used in real workflows. Aim for at least 80% of the current component gallery. Keep specialist controls in their component pages until an example has a real use for them. The block collection and the one-command theme installer are separate. A CLI for installing blocks remains a future possibility.
<!-- SECTION:CONSEQUENCES:END -->

