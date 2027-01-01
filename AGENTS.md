# Working on Lumiose

## Scope and decisions

- Discussion, review and planning requests don't start implementation.
- When asked to work through the backlog, keep going until every eligible task is done or waits on
  the user.
- Do what was asked. List other work worth doing at the end instead of starting it.
- **Syntax and developer experience belong to the user:** authoring syntax, public API shape, file
  formats, and anything else developers write or see. Get an explicit yes before building or
  recording such a decision. A question like "would X be possible?" is not a yes; keep it a proposal.
- Technical, architecture, performance and process decisions are yours. Record the ones that guide
  future work, with their rationale (decision-16).
- Ask about consequential unresolved product, architecture, security, or destructive decisions.

## Commands

- `pnpm check` builds the compiler, then runs the type check, lint, tests, size check and
  `cargo test`. CI also runs `cargo fmt --all --check` and
  `cargo clippy --workspace --all-targets -- -D warnings`, the Playwright suites, `pnpm pack:check`
  and `pnpm audit:packages`.
- One test file: `pnpm vitest run <path>`. One crate: `cargo test -p <crate>`.
- `pnpm fmt` formats the repository with the pinned oxfmt.
- After changing Rust code, run `pnpm build:compiler` before the TypeScript tests: they use the
  built binary.
- TypeScript sources run through Node's type stripping, so keep them within `erasableSyntaxOnly`.
- Pin Rust dependencies exactly, in `[workspace.dependencies]`.
- Browser targets: framework code and the CSS build target use Baseline widely available.
  `@lumiose/ui` may also use Baseline newly available features without a fallback, and uses
  features outside Baseline (customizable `<select>`) only as progressive enhancement over the
  native element (decision-108).

`.github/CONTRIBUTING.md` covers the e2e suites, fuzzing, demos and releases.

## Checking your work

- Run the tests for what you changed, once. Run `pnpm check` once at the end.
- Follow the `verify` skill for a change that users can notice: it runs the change in a real app.
- Don't benchmark, compare old and new builds, or re-run passing tests unless asked.
- Check as much as needed when the risk is high: compiler output, hydration, the reactive core,
  security-sensitive code, or a bug that is hard to reproduce.
- Fix the cause of a flaky test; don't add retries (decision-76).
- Claim a speedup or regression only from an in-process A/B (old and new builds in one process,
  alternating), because separate runs vary too much. For server rendering:
  `pnpm --filter @lumiose/bench-ssr ab <ref>…`.
- For UI work, show screenshots in chat after important changes and at the end. When requesting a
  consequential UI decision, show the current result with a disposable screenshot when practical.
  Keep the final ones in `backlog/assets/`, linked from the task.

## Docs

Docs ship inside the packages and agents read them from there, so a stale page misleads users.

- A change to user-facing API, syntax, behaviour, diagnostics or CLI output updates its pages in the
  same commit: `packages/lumiose/docs/`, `packages/ui/docs/` or `packages/stsx/docs/`.
- Follow the writing guide in `apps/web/CONTRIBUTING.md` (Writing docs pages).
- Follow `packages/ui/DESIGN.md` when proposing, building, styling, theming, or reviewing
  `@lumiose/ui` components, themes, or `/ui` demos.
- Regenerate with `pnpm --filter <package> docs:gen` and keep `docs:check` and the docs tests
  green, for `lumiose`, `@lumiose/ui` and `@lumiose/stsx`.

## Backlog

`backlog/` holds the plan, the specs and the decisions, and is committed with the code. Use the
`backlog` CLI for every change to it, decisions included; `backlog agent-instructions` explains how.

- Create a task for work that needs planning, a decision or a handoff. A small fix is just a commit.
- Keep plans, decisions, blockers and completion evidence in the task. Append notes without
  replacing existing ones, and don't reset, clean or rewrite backlog history.
- Put a question for the user on its task with `backlog task ask`, then carry on with work that
  doesn't depend on the answer. `backlog task list --needs-feedback` lists the open ones.
- Mark a task Done only when its criteria are met and checked, its changes are on the working
  branch and its docs are current. Say what you could not verify. Do not mark blocked or partially
  completed work Done.
- The architecture spec is doc-1, the compiler-runtime contract is doc-2.

## Git, pushing and releases

- Commit early, in small Conventional Commits that name the task if there is one, so the user can
  follow progress. Never `git add -A`; commit only what belongs to the change, and leave edits you
  didn't make alone.
- Add commits rather than amending, resetting or rewriting existing ones.
- Push branches and open pull requests freely; merging is the user's. Batch pushes to `main`
  and don't push backlog-only commits on their own. Stable framework and UI releases deploy the website.
- Tag, publish or release only when the user asks, and only through
  `pnpm release:framework <x.y.z>` / `pnpm release <x.y.z>` (or `pnpm release:ui <x.y.z>` for the
  UI package). It writes the versions, the changelogs, `packages/compiler/index.js` and `llms.txt`,
  so don't edit those by hand.
- Before a minor release, run a security review (the `app-security-review` skill) of the request
  handler, form actions, Origin check, body parsing, sanitizers and SSR escaping, and record the
  findings as tasks (decision-56). Vulnerability reports follow `.github/SECURITY.md`.

## Issues, pull requests and comments

They are published from the user's account, so write them as the user, in first person.

- Never address the user or name them in the third person. Write "Needs a decision", not "needs your
  decision" or "your call".
- Don't state opinions or decisions the user hasn't given. Write "Suggested: option 1", not
  "I recommend option 1".
- Say plainly what was checked and what was not, without claiming the user did it by hand.
- Never publish a session URL (`claude.ai/code/session_…`), also not in a commit message, and leave
  out "Generated by" footers.

## Limits

- Don't run anything under `benchmarks/evals/`, `validate` included, without the user's permission:
  runs cost the user money. Editing the files is fine.
- This repository is public. Keep local details out of files and commit messages: absolute paths
  (`/Users/…`, `~/…`), usernames, hostnames, temp directories or checkout locations. Name other
  projects by their public URL, and check the diff for them before committing.
- Don't read `*.prompt.txt` or `*.prompt.md` files for context.
- Put scratch files in `.local/`, which Git ignores. Preserve `.local/data/` and `.local/keep/` if
  they exist.
