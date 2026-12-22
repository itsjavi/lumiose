---
id: TASK-265
title: Diagnostics print the online docs URL
status: To Do
assignee: []
created_date: '2026-10-12T22:03:00Z'
updated_date: '2026-12-22T03:57:11Z'
field_updated_at:
  content: '2026-12-22T03:57:11.139Z'
labels:
  - diagnostics
  - dx
dependencies: []
priority: low
ordinal: 267000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Proposal from Beacon (TASK-186), needs the user's OK (message shape/DX). app/diagnostics.ts says messages point to 'lumiose docs <code>' until the docs site is online (TASK-122); the site is now online at https://itsjavi.com/lumiose/docs/errors/LUMxxxx (all 50 pages 200). Option: compiler/CLI diagnostics (not the browser runtime, to keep its size) also print the URL. Runtime size cap applies if any browser message changes.
<!-- SECTION:DESCRIPTION:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-22T03:57:11Z

> Should compiler and CLI diagnostics also print `https://lumiose.dev/docs/errors/LUMxxxx`, as one extra line after the `lumiose explain <code>` hint? The browser runtime would not, to keep its size. Recommendation: yes.
<!-- SECTION:QUESTIONS:END -->
