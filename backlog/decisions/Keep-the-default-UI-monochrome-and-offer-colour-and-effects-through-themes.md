---
updated_date: '2027-01-01T13:10:40Z'
id: decision-110
title: Keep the default UI monochrome and offer colour and effects through themes
date: '2027-01-01T13:04:07Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
The default UI is flat, square and monochrome (decision-90). A theme editor needs enough colour and depth to distinguish actions and feedback. Changing the defaults would also restyle apps that only wanted a package update.
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
As agreed in TASK-704 Q1, Q3 and Q4, keep the current @lumiose/ui default. Offer a colourful editor preset with a conventional blue primary and distinct information, success, warning and danger colours.

Give themes presets with small adjustments for shadows, full-screen backdrop blur and motion, plus separate corner shape and radius choices. Include off settings and respect reduced motion.

Typography covers individual UI text and opt-in prose for HTML or rendered Markdown. A theme can choose body, heading and code fonts. Headings follow the body font until a heading font is chosen.

As agreed in TASK-704 Q2, Q6 and Q7, generate both modes and their interaction colours from base choices. Each manual colour override survives a change of base colour or a shuffle until reset. Show the failing pair and its contrast ratio when a manual edit is hard to read. A warning keeps the theme editable and installable.

Presets and random themes must pass contrast checks in both modes. A successful shuffle can be undone. If the overrides make a passing combination impossible, keep the current theme and identify the conflicting overrides. This preserves manual choices without presenting a failing combination as a recommended one.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
The default remains usable for monochrome layouts. A personalised theme must preserve the cues that distinguish statuses without colour. The same typography choices can carry through an app and its articles without restyling every document globally. M20 tracks the work. Public token names and authoring syntax remain open.
<!-- SECTION:CONSEQUENCES:END -->

