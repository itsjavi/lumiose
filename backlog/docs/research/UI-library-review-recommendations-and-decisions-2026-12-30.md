---
id: doc-16
title: UI library review recommendations and decisions (2026-12-30)
created_date: '2026-12-30T23:38:30Z'
labels:
  - research
  - ui
---
Every recommendation from the 2026-12-30 review of `@lumiose/ui`, by priority, with the user's decisions and the task that carries each one. The reviews are doc-13 (Claude Opus 5.5) and doc-14 (gpt-6.3-astra), and doc-15 is their summary. The tasks are in milestone m-19.

**From:** O = Opus 5.5 (doc-13), C = gpt-6.3-astra (doc-14). **Decision:** a decision record holding the user's answer. "Technical" means no product or API decision is needed. Decided rows still go through their tasks, which get the remaining names approved before they're built.

## The user's decisions

The user decided on 2026-12-30 that the primitives stay as headless as Base UI's and Radix's. The 15 answers that followed are recorded in 13 decisions:

| Decision | Covers rows |
|---|---|
| decision-93: @lumiose/ui stays headless; the default theme ships as copy-in themed components | 15, 24, 25, 47 |
| decision-94: @lumiose/ui's custom element tags are an implementation detail | 16, 36 |
| decision-95: @lumiose/ui names follow Base UI, without aliases | 17 |
| decision-96: Apps load @lumiose/ui's structural CSS with one import | 26 |
| decision-97: @lumiose/ui component pages lead with examples and end with the API | 23, 38 |
| decision-98: @lumiose/ui states a WCAG 2.2 AA target until a screen-reader pass is recorded | 6 |
| decision-99: Marquee pauses on click or touch, and needs no Toggle | 14 |
| decision-100: Splitter's single-pointer alternative is a documented recipe | 30 |
| decision-101: The MCP ui_components tool returns an index unless asked for a component | 4 |
| decision-102: The default theme paints the page | 22 |
| decision-103: Combobox's no-JavaScript limit is reopened | 41 |
| decision-104: @lumiose/ui's built-in labels default to the page's language | 28 |
| decision-105: @lumiose/ui publishes test helpers for apps | 29 |

## P0: now (silent bugs or wrong information, cheap to fix)

| # | Recommendation | Area | From | Decision | Task |
|---|---|---|---|---|---|
| 1 | Field: give Label, Control and Error one shared id, so setting an `id` on the control no longer disconnects the label (Input, Select, DateField, ColorField). | A11y | C | Technical | TASK-651 |
| 2 | Run callers' `on:input`, `on:change` and `on:toggle` handlers alongside the internal ones (Input, Switch, Select, Dialog), and check the other parts. | DX | C | Technical | TASK-652 |
| 3 | MCP `ui_components`: generate parts, props and types from the TypeScript exports; look up by export name, alias or slug; CI test against the types. | Agents | both | Technical | TASK-653 |
| 4 | MCP `ui_components` with no name returns an index (export name, summary, docs topic). | Agents | O | decision-101 | TASK-653 |
| 5 | `lumiose-ui` skill and AGENTS section: island-boundary rule, theme setup, Field and Form, no-JS caveats; trigger on every component family; remove the contradictions. | Agents | both | Technical | TASK-654 |
| 6 | Reword the WCAG claim as a target, with a dated coverage matrix. | Docs | both | decision-98 | TASK-655 |
| 7 | Remove the merge-conflict markers from `default.css`; CI check for conflict markers. | Hygiene | both | Technical | TASK-656 |

## P1: before the next minor release

| # | Recommendation | Area | From | Decision | Task |
|---|---|---|---|---|---|
| 8 | Reveal an invalid control inside a hidden Tabs, Accordion, Collapsible or Steps panel before focusing it. | Forms, a11y | C | Technical | TASK-657 |
| 9 | Toolbar: arrow keys leave inputs without a caret API; one tab stop after a reveal. | Keyboard | C | Technical | TASK-658 |
| 10 | Toolbar.Input: a disabled checkbox or radio doesn't toggle. | A11y | C | Technical | TASK-658 |
| 11 | Command: disabled LinkItems don't navigate before the script loads; enabled items stay tabbable. | No-JS | C | Technical | TASK-659 |
| 12 | Editable.Preview: a role, a name and an editing cue, or no tab stop. | A11y | O | Technical | TASK-660 |
| 13 | InlineAutocomplete's textarea keeps textbox semantics; `aria-haspopup` and popup role follow the config; valid grid rows. | A11y | both | Technical | TASK-661 |
| 14 | Marquee: a new option pauses and resumes on click or touch as well as hover and focus; inner links and buttons keep working; no Toggle required; a focused link stays visible. | A11y | C | decision-99 | TASK-662 |
| 15 | Copy-in themed components (shadcn-style CLI command) that put each class on the right part; primitives stay headless. | DX | both, reshaped | decision-93 | TASK-663 |
| 16 | Hide the `lu-*` tags: opt-in tag types, no tag selectors in the docs, one How it works page. | DX | both | decision-94 | TASK-664 |
| 17 | Rename drifted names to Base UI's, without aliases; naming rule in DESIGN.md. | API | O | decision-95 | TASK-665 |
| 18 | Report LUM4002 only when a `client:` directive is present. | DX | O | Technical | TASK-666 |
| 19 | E2E routes that combine components, tested before and after the scripts load. | Testing | C | Technical | TASK-667 |
| 20 | Generate script sizes, the theming class table and browser versions; fix Safari 27, the README index and the class table. | Docs | both | Technical | TASK-668 |
| 21 | Export `FormValues` from the root; test root and entry type parity. | DX | C | Technical | TASK-669 |
| 22 | The default theme sets the page background and text colour on `:root`, in `lu.theme`. | Theming | O | decision-102 | TASK-670 |

## P2: before 1.0

| # | Recommendation | Area | From | Decision | Task |
|---|---|---|---|---|---|
| 23 | Component pages: short summary, examples with a Preview/Code toggle, Anatomy, then the full API at the end; a sticky On this page nav. Base UI, Radix and shadcn as references. | Docs | both, plus the user | decision-97 | TASK-671, TASK-672 |
| 24 | Card, Badge, Kbd, KbdGroup, ButtonGroup, Label, Table and Skeleton become themed components in the copy-in layer, rendering their ARIA. | DX | both | decision-93 | TASK-663.1 |
| 25 | A typed `variant` on the themed components; no `data-variant` in authored code. | DX | O | decision-93 | TASK-663 |
| 26 | One `@lumiose/ui/styles.css` import as the documented setup; `lumiose check` warns when it's missing. | DX | revised | decision-96 | TASK-673 |
| 27 | `lumiose check` flags parts passed into an island. | DX, agents | both | Technical | TASK-674 |
| 28 | Built-in labels default to the page's `lang`; the instance's `lang` still wins. | i18n | both | decision-104 | TASK-675 |
| 29 | Publish test helpers for apps. | Testing | both | decision-105 | TASK-676 |
| 30 | Splitter: a docs recipe for single-pointer resizing; handles named after their panels. | A11y | C | decision-100 | TASK-677 |
| 31 | Steps: server-rendered progress semantics; triggers hidden until upgrade; focus kept on Prev and Next. | No-JS, a11y | both | Technical | TASK-678 |
| 32 | Field: Description linked without JavaScript; no `for` on the label around groups. | A11y | O | Technical | TASK-679 |
| 33 | Slider reports reachable bounds; AngleSlider stays on its step grid. | A11y, forms | C | Technical | TASK-680 |
| 34 | Drop `id` from the types of parts that always use a generated id. | DX | O | Technical | TASK-681 |
| 35 | ColorField `required`: document what it can't check. | Docs | C | Technical | TASK-668 |
| 36 | Register `lu-field` and `lu-input-group` like every other `lu-*` tag. | Architecture | both | Technical | TASK-682 |
| 37 | Docs: a capability matrix (server-rendered, no JS, no island, signals) and a table of differences from Base UI. | Docs | C | Technical | TASK-683 |
| 38 | One-sentence `llms.txt` summaries. | Agents | O | decision-97 | TASK-671 |
| 39 | Screen-reader pass (VoiceOver with Safari, NVDA with Firefox), plus Firefox and shipping Safari. | A11y | both | The user's | TASK-361 |
| 40 | Footers inside dialogs and cards don't become page landmarks. | A11y | O | Technical | TASK-684 |

## P3: later, or check first

| # | Recommendation | Area | From | Decision | Task |
|---|---|---|---|---|---|
| 41 | Combobox without JavaScript: server-rendered label plus a hidden input. | No-JS | O | decision-103 | TASK-685 |
| 42 | Check Toast announcements in real screen readers. | A11y | C | Check | TASK-361 |
| 43 | Check placement where anchor positioning is only partly supported. | Browser | C | Check | TASK-686 |
| 44 | Check focus when a focused row leaves a virtual list. | A11y | C | Check | TASK-687 |
| 45 | Check that linked or monorepo installs ship their client scripts. | Build | O | Check | TASK-688 |
| 46 | Cover Form `values` serialization in the pre-minor security review. | Security | O | Technical | TASK-689 |
| 47 | Per-component theme CSS, as part of the copy-in command's design (TASK-545). | Performance | O | decision-93 | TASK-663 |

## Not adopted

- Primitives rendering their theme classes, or a part attribute, themselves: they stay headless (decision-93).
- A `variant` prop on the primitives (decision-93).
- Auto-importing each component's structural CSS: `@layer` order would leave the app's control (decision-96).
- Requiring a Marquee Toggle, or rendering one by default (decision-99).
- Splitter grow and shrink button parts (decision-100).
- Replacing the custom elements with attribute markers or islands (decision-94).

## Open on the tasks

- TASK-662 asks for the Marquee option's name and how keyboard users pause the strip: a click or touch pause doesn't reach the keyboard, and WCAG 2.2.2 needs one that does.
- TASK-664 asks for the name of the opt-in entry for the tag types.
- TASK-663 proposes the copy-in command, including whether the rendered HTML keeps `data-variant` as the theme's selector. "No data-variant" was read as: never in authored code or the docs.
- TASK-673 and TASK-674 get their diagnostics' messages approved.
- TASK-676 gets the test helpers' name, API and test-runner dependency approved.
