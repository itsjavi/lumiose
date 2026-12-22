---
updated_date: '2026-12-22T03:57:20Z'
date: '2026-10-08T11:34:00Z'
id: decision-16
title: 'Backlog workflow: tracked in the main repo, decisions only after user approval'
status: accepted
---
## Context
<!-- SECTION:CONTEXT:BEGIN -->
`backlog/` was first a Git repository of its own. On 2026-10-08 the user moved it into the main repository and asked for backlog changes to be committed with the work.

The user also objected when a decision was recorded before they had approved it. That record came from an exploratory question about `fallback` props.

Until 2026-12-22 the repository also defined a team of named agents (`agents.json`), with claim folders and locks in `.local/coordination/`. Backlog 2.x claims tasks itself and agents isolate parallel work on their own, so the user removed that setup.
<!-- SECTION:CONTEXT:END -->
## Decision
<!-- SECTION:DECISION:BEGIN -->
**Backlog in the main repository**
- `backlog/` is tracked by the main repository, and its changes are committed with the work they describe.
- The Backlog CLI makes every change, decisions included. It does not commit (`auto_commit: false`).
- Tasks are for work that needs planning, a decision or a handoff. A small fix is just a commit (user, 2026-12-22).
- Questions for the user go on the task they belong to (`backlog task ask`), not in a separate document (user, 2026-12-22).

**Agents**
- The repository does not name agents, assign them areas, or tell them how to orchestrate, claim or lock (user, 2026-12-22: "let models do whatever they consider by its defaults").

**Who approves which decisions** (user, 2026-10-08: "you can decide about everything else, I only wanted to decide about the syntax and DX")
- **Syntax and developer-experience decisions require explicit user approval.** These cover authoring syntax, public API shape, file formats, and what developers write or see.
  - Record such a decision only after an explicit "yes", "let's do it", "use X", or a selected option.
  - Exploratory questions ("would X be possible?", "why not Y?") are not approval.
  - Until approval, keep options as proposals.
- **All other decisions are delegated to the agent doing the work:** technical, architecture, performance, tooling-internals and process decisions, recorded as `accepted` with their rationale.
  - If a technical choice would change something developers write or see, it goes back to the user.
<!-- SECTION:DECISION:END -->
## Consequences
<!-- SECTION:CONSEQUENCES:BEGIN -->
- The backlog history sits alongside the code history.
- Syntax and DX decisions take an extra round-trip, and the decision log reflects only choices the user owns.
- Older tasks and decisions still mention agent names, claims and doc-10. They are history, not instructions.
<!-- SECTION:CONSEQUENCES:END -->
