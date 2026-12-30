---
id: decision-97
title: '@lumiose/ui component pages lead with examples and end with the API'
date: '2026-12-30T23:31:23Z'
status: accepted
---
## Context

<!-- SECTION:CONTEXT:BEGIN -->
decision-64's template orders component pages Anatomy, API, Example, Styling, Keyboard and focus, Without JavaScript, Browser support, Related. The first runnable example sits around line 75, the other examples need a long scroll to find, and the median page is about 1,100 words. `apps/web/CONTRIBUTING.md` asks for a runnable example first and pages of about 600 words (doc-13, doc-14).
<!-- SECTION:CONTEXT:END -->

## Decision

<!-- SECTION:DECISION:BEGIN -->
User decision, 2026-12-30. Amends decision-64's section order; its sections and checks otherwise stay.

- A summary of at most three sentences, then a live example with a Preview/Code toggle, as other UI library sites have.
- Every example is easy to find near the top, without long scrolling.
- Anatomy stays, after the examples, because example code is not always the thing to copy.
- The full API and props go at the end.
- Script sizes and browser notes become callouts. Element internals move to the "How it works" page.
- The site gets a sticky "On this page" navigation with anchors to the sections.
- Base UI's, Radix's and shadcn's component pages are the reference for how to distribute the content.
<!-- SECTION:DECISION:END -->

## Consequences

<!-- SECTION:CONSEQUENCES:BEGIN -->
- The docs test that checks the template, the `llms.txt` summaries and the site's UI page layout change with it.
<!-- SECTION:CONSEQUENCES:END -->

## Alternatives

<!-- SECTION:ALTERNATIVES:BEGIN -->
- Keep the template and amend the writing guide for component pages. Rejected.
<!-- SECTION:ALTERNATIVES:END -->

