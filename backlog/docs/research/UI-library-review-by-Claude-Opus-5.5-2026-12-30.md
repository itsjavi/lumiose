---
id: doc-13
title: UI library review by Claude Opus 5.5 (2026-12-30)
created_date: '2026-12-30T13:20:11Z'
labels:
  - research
  - ui
---
> Independent review of `@lumiose/ui` 0.3.0 at commit `7acceaca`, written on 2026-12-30 by Claude Opus 5.5 (xhigh effort) from the same brief as the other review. The combined summary is in the "UI library review summary" doc in this folder. Paths under `.local/` (scratch apps, scripts, screenshots, raw output) were local evidence and are not committed; relative links in the report point into `.local/reviews/`. The report below is verbatim.

# @lumiose/ui review (Opus 5.5)

Reviewed on 2026-12-30 against `main` at 7acceaca (0.3.0). I read the package source, docs, DESIGN.md,
decision-62, decision-92 (M18), doc-9 and the agent tooling. I built three screens in a scratch app
(`.local/ui-scratch`), ran axe and keyboard checks with Playwright against my screens and the ui-e2e
fixture (dev server on 5181, now stopped), ran a TypeScript-API diff of every documented prop
against the source types, ran the MCP catalog parser on the shipped docs, and ran `size.ts`.
Scripts and raw output are in `.local/reviews/` (`props-diff.*`, `defaults-diff.mjs`,
`catalog*.ts`, `pw/*.mjs`, `axe-fixtures.txt`, screenshots).

While I worked, someone else edited files in the working tree (ui-e2e `a11y.ts`,
`angle-slider`/`clipboard`/`color-field`/`editable`/`marquee`/`steps` e2e files, the clipboard
fixture page, plus the three clipboard files that were already modified). I did not touch them,
and I did not run the Playwright e2e suites so I would not collide with that work.

---

## 1. Verdict

The engineering is strong. The package is native-first, and the fixture pages pass axe with no
WCAG violations in light, dark and with JavaScript removed (I verified this). Every documented
prop exists in the TypeScript types. Keyboard contracts are deep and tested.

What lets the package down is the layer between the components and the people (and agents) using
them:

- Theme classes have to be added by hand, and the part that takes the class changes from one
  component to the next.
- Some patterns ship only as CSS classes, mentioned in one table of one page.
- The newer M18 components follow Ark UI's names and conventions, so the API now has two naming
  systems.
- The machine-readable catalog for agents (MCP `ui_components`) gets props wrong and is far too big.
- The docs are accurate but long and dense, well past the house writing guide.

Custom elements are **not** what makes it hard to keep in your head: app authors never write a
`<lu-*>` tag (section 2).

| Area                           | Score | Why                                                                                                                                                                                                                                                                                          |
| ------------------------------ | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Developer experience           | 6/10  | Parts, `bind:`, typing and runtime errors are good. Hand-applied theme classes in inconsistent places, per-component CSS imports, two naming systems and a misleading type error cost real time.                                                                                              |
| AI agent readiness             | 5/10  | Plenty of material, but the MCP catalog drops or misplaces props on 20 pages and returns 258 KB unfiltered. The skill doesn't cover the island-slot rule, the CSS-only patterns or forms. `lumiose check` catches none of the likely mistakes.                                                  |
| Accessibility                  | 7/10  | Axe-clean across all 48 fixture routes and three modes; APG keyboard work is thorough. But no screen-reader pass has ever been recorded (TASK-361 AC #2), Editable's preview is a focusable element with no role, and the README claims conformance.                                          |
| Documentation accuracy/reading | 6/10  | Props and defaults match the source very well. Script sizes, one Safari version claim and the theming class table have drifted. Readability is poor against `apps/web/CONTRIBUTING.md`: median page 1,100 words, median summary 61 words, implementation detail everywhere.                      |

---

## 2. The custom-elements question

### What renders what (verified in source and in the rendered HTML)

| Kind                                                                    | Components                                                                                                                                                                                                                                                                                                                                                                             | Does the app author write the tag? | Theme class goes on…                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. Defined light-DOM custom element** (27 tags, `customElements.define`) | Accordion, AngleSlider, Avatar, Clipboard, ColorField, Combobox + Autocomplete (`lu-combobox`), Command, ContextMenu (`lu-context-menu` + `lu-menu`), DateField, Editable, FileUpload, InlineAutocomplete, Marquee, Menu, Menubar (+ `lu-menu` per menu), NavigationMenu, NumberField, OTPField, PasswordField, ScrollArea, Slider, Splitter, Steps, Tabs, Toast (only `Toast.Viewport`), ToggleGroup, Toolbar | No: `Menu.Root` etc. render it     | Usually Root (`lu-tabs`, `lu-combobox`, `lu-toolbar`…). **Menu and ContextMenu put it on every `Popup`**, so the `lu-menu` *class* sits on a different element from the `<lu-menu>` *tag*. NavigationMenu's class lands on the inner `<nav>`, not on `<lu-navigation-menu>`. Toast needs `lu-toast-viewport` on the Viewport *and* `lu-toast` on each Root. Menubar needs `lu-menubar` on the bar and `lu-menu` on each popup. |
| **B. `lu-*` tag that is not a custom element**                         | Field (`<lu-field>`), InputGroup (`<lu-input-group>`)                                                                                                                                                                                                                                                                                                                                  | No                                 | Root. Behaviour comes from a delegated document listener plus a `MutationObserver` on `document.documentElement` (`src/input-group/input-group.script.ts:106-142`, `src/field/field.script.ts:450`). `customElements.get("lu-field")` is `undefined` (checked in the browser).                                                                                                                                                                         |
| **C. Native element plus a small `?client` script**                     | Dialog, Drawer, Popover, Tooltip, PreviewCard, Collapsible, Checkbox, CheckboxGroup, RadioGroup, Switch, Button (`focusableWhenDisabled`), Select (items with `label`), Textarea (`autoResize`), Toast.Root                                                                                                                                                                            | n/a                                | **Popup** for Dialog, Drawer, Popover, Tooltip and PreviewCard. Root for Select and Collapsible. **Every control** for Checkbox, Radio and Switch (on top of `lu-fieldset` on the group).                                                                                                                                                                                                                                                                                  |
| **D. Native markup, no script**                                         | Input, Fieldset, Form, Progress, Meter, Separator, Alert, Spinner, Breadcrumb, Pagination (links), **Toggle (needs an island to toggle)**, Virtualizer / VirtualList / Grid / Table (island-only)                                                                                                                                                                                       | n/a                                | Root or the element. Each `Toggle` needs `lu-toggle`. The virtual components have no theme class.                                                                                                                                                                                                                                                                                                                                                       |
| **E. Theme class only, no component**                                   | `lu-card`, `lu-badge`, `lu-kbd`, `lu-kbd-group`, `lu-button-group`, `lu-label`, `lu-table`, `lu-skeleton` (plus `lu-button` / `lu-input` on raw elements)                                                                                                                                                                                                                              | They write raw HTML                 | By hand, with the ARIA the docs prescribe (for example `lu-table` needs `role="region" tabindex={0} aria-label`; `lu-skeleton` needs `aria-hidden` inside an `aria-busy` status).                                                                                                                                                                                                                                                                                    |

### Where the cognitive load actually comes from

1. **Hand-applied theme classes in inconsistent places.** This is the biggest load. On my settings
   screen, four fields and a submit button needed 14 `class="lu-…"` attributes. The class goes on
   the Root (Tabs, Combobox, Select, Field), on the Popup (Dialog, Popover, Menu, and every
   submenu Popup), or on every child (Toggle, Checkbox, Radio, Switch, Toast.Root, buttons).
   Forgetting one fails silently: the component works but looks unstyled, and nothing warns you.
2. **CSS-only patterns that only exist in `theming.md`.** Card, Badge, Kbd, Table, Skeleton,
   ButtonGroup and Label aren't components, aren't in the README component table, and aren't in
   `ui_components`. `lumiose docs card` finds no topic.
3. **Name collisions between tags and classes.** `lu-menu` is both a tag (Menu.Root's box-less
   wrapper) and a class (the popup). `lu-navigation-menu` is likewise split across two elements.
   Readers can't tell whether a name in the docs means a tag or a class.
4. **Implementation detail on every page.** Each page talks about "the element", "the client
   script", sizes, decision numbers, and tag selectors as styling hooks (`lu-field:has(...)`,
   `lu-combobox:disabled`, `lu-number-field[data-scrubbing]`), while `theming.md` says to style
   through class props.
5. **Behaviour that depends on page versus island.** A ToggleGroup works on a server page, but a
   lone Toggle does nothing there. Steps' buttons render without JavaScript but do nothing. A part
   passed into an island's slot throws.
6. **The tags leak into autocomplete.** Importing `@lumiose/ui` adds 29 `lu-*` entries to the global
   `JSX.IntrinsicElements` (module augmentation in each component file, for example
   `src/menu/menu.tsx:27-37`). Typing `<lu-` in any TSX file offers tags the author should never
   write.

So the custom elements themselves cost authors almost nothing. They cost something only through
items 3, 4 and 6, which are about how the tags are documented and typed.

### Alternatives

| Option                                                                                          | Bundle                                                                                                                                                                                                                                    | No-JS / SSR / progressive enhancement                                       | Island interop                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Styling                                     | Debuggability                                                                          | Agents                                                     |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| **(a) Keep custom elements, fully hidden**                                                      | Unchanged                                                                                                                                                                                                                                 | Unchanged (good)                                                            | Unchanged: the island components drive the element through properties (`element.open = wanted`, `src/menu/menu.tsx:247-253`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | Needs the class fixes below to pay off      | `lu-*` in DevTools names the owning component (a plus)                                  | Better once tags leave the docs and the autocomplete       |
| **(b) `data-lu-*` markers plus one delegated / MutationObserver runtime**                       | Similar or slightly larger: you rebuild connected/disconnected lifecycle, late-inserted DOM (islands, client navigation), cleanup and bfcache restore                                                                                    | Same                                                                        | Worse. You lose per-instance properties (you'd need `getMenu(el).open = …` and a WeakMap of controllers). You lose form association: Combobox uses `ElementInternals` for its value, `:invalid`, `formResetCallback` and state restore (`src/combobox/combobox.script.ts:125`), and those would become hidden inputs. A document-wide subtree observer runs on every mutation, which matters for the virtual lists. | Same                                        | Worse: markers are less obvious than tag names                                          | No better: authors never wrote the tags anyway             |
| **(c) Every behavioural component is an island**                                                | Much larger: the island loader alone was 11 KB brotli in my build, plus hydration per instance                                                                                                                                             | Loses the server-first, works-before-JS story, which is the package's reason to exist | The island-slot rule would bite far more often, since every component becomes a boundary                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | Same                                        | Same                                                                                   | Worse                                                      |
| **(d) My suggestion: (a) plus automatic theme hooks plus a "patterns" tier plus static checks** | Unchanged (a few bytes of class names)                                                                                                                                                                                                    | Unchanged                                                                   | Unchanged                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           | One rule: import the theme and it applies    | Same as (a)                                                                            | Much better: fewer things to remember, and checkable       |

### Recommendation (proposal: syntax and public API are the user's decision)

Keep the custom elements as a private implementation detail. Ditching them would not lower the
load on authors, and it would cost form association, the property bridge islands use, and
lifecycle handling you'd have to rebuild by hand. Instead, remove the sources of load listed
above:

1. **Apply theme hooks automatically.** Each part the theme styles always renders its stable hook:
   either the `lu-<component>` class itself, or a public part attribute such as shadcn's
   `data-slot`. Decision-62 rejected `data-part`, so this reopens that decision. Importing
   `themes/default.css` then becomes the only "theme flag": without that CSS the hooks are inert.
   Variants stay as `data-variant`, ideally as typed props (`variant="primary"`). Users who want
   one instance unstyled already win with unlayered CSS; per-component theme files
   (`themes/default/dialog.css`) would let them skip a component entirely and shrink the 126 KB
   (minified) monolithic theme.
2. **Promote the CSS-only patterns to thin components, or at least catalogue them.** `Card`
   (Header/Footer), `Badge variant`, `Kbd`/`KbdGroup`, `ButtonGroup` (requiring `aria-label`),
   `Label`, `Skeleton` (renders `aria-hidden`), and `Table` (renders the focusable, labelled scroll
   region, which is an a11y footgun today). Typed variants also stop silent typos:
   `data-variant="danger"` does nothing and passes every check. If they stay as classes, give them
   a "Patterns" page and list them in README, `llms.txt` and `ui_components`.
3. **Hide the tags.**
   - Drop the global `JSX.IntrinsicElements` augmentation from the default types (or move it to an
     opt-in `@lumiose/ui/elements` types entry for the "other frameworks" use).
   - Stop using tag selectors in Styling sections.
   - Move each page's "The element is also an API" block into one "How it works / element API"
     page.
4. **Make the outliers consistent.** `lu-field` and `lu-input-group` should either become real
   elements or become plain elements with a marker, so that every `lu-*` tag means the same thing.
   Rename the collisions (for example, make the theme hook for Menu's popup `lu-menu-popup`) or
   let point 1 make them moot.
5. **Auto-include `lu.core` CSS.** Components already load their scripts automatically through
   `?client`. Importing each component's core stylesheet from its module would leave only the
   theme import for users. I haven't verified that Lumiose's SSR CSS collection picks up CSS
   imported from `node_modules` components, so this needs checking first.
6. **Add static diagnostics** in `lumiose check` for: `@lumiose/ui` parts passed as children or
   props to an element with `client:*`; a page that renders UI components with no `lu.core` CSS in
   its layout; and unknown `data-variant` values on theme classes.

---

## 3. Findings (most severe first)

### Verified (I ran or traced it)

**F1. MCP `ui_components` drops and misplaces props, and mangles types.** Area: agent readiness.
Severity: **major**.

- Evidence: `packages/cli/src/docs/ui.ts:162-165`. Part headings must match
  ``/^### `?([\w.]+)`?\s*$/`` and the prop cell must be a single code span. I ran `uiCatalog` on
  the shipped docs (`.local/reviews/catalog.ts`).
- What goes wrong. Headings like `### Tabs.Tab and Tabs.Panel` (17 headings on 14 pages; with the combined-cell rows below, 20 pages are affected)
  don't match, so their props are filed under the previous part:
  - `Tabs.List` gets `value` (type `both`, default `string`) and `disabled` (type `Tab`).
  - `Combobox.Item` gets the popup's `side`/`align`/`sideOffset`/`alignOffset`.
  - `Command.Popup` gets the item props.
  - `Steps.Root` gets `index`.
  - `Toolbar.Root` gets `disabled` twice plus `focusableWhenDisabled`.
- Rows with several props in one cell (`` `name`, `form` ``, `` `open`, `onOpenChange`, `bind:open` ``)
  are dropped. For example, NumberField.Root loses `min`, `max`, `name`, `form`, `required`,
  `disabled` and `readOnly`, and Autocomplete and Command lose `open`/`onOpenChange`.
- Types with several code spans come out as `` string`, `string[]` with `multiple ``.
- Impact: an agent following the MCP instructions puts `value` on `Tabs.List`, or omits `name` on
  a NumberField.
- The docs test ("gives the MCP catalog the parts, props…") only checks presence, not correctness.
- Fix: parse multi-part headings and multi-name cells; add a test that diffs the catalog against
  the TS types. My `.local/reviews/props-diff.mjs` does that diff in under a second.

**F2. `ui_components` with no argument returns 258,544 bytes (~65k tokens).** Area: agents.
Severity: **major**.

- Evidence: `.local/reviews/catalog-size.ts`. The server `INSTRUCTIONS` tell agents to call it.
- What goes wrong: it floods or truncates the agent's context (many clients cap tool output well
  below that).
- Fix: with no name, return the component list only (name, summary, topic); return the full entry
  for `name`.

**F3. The `lumiose-ui` skill and the AGENTS UI section miss the most likely agent mistakes.**
Area: agents. Severity: **major**.

- Evidence: `packages/cli/src/agents/index.ts:204-283` and `:38-62`.
- The skill's `description` triggers only for "dialog, drawer, popover, tooltip, menu, context
  menu, tabs, select, combobox, accordion, collapsible or toast". A settings form (Field, Switch,
  Radio Group, Form `errors`/`values`) or a slider won't load it.
- Neither text mentions:
  - the island-slot rule (parts passed as island children throw);
  - the CSS-only patterns (`lu-card`, `lu-badge`, `lu-table`…);
  - the fact that some parts need their theme class on the Popup or on each child;
  - Field/Form wiring.
- The skill says "do not set `id`… on them". README's "Ids" section lists the parts that do honour
  your id. These contradict each other.
- The skill says "In a server-rendered page the components work without an island". That is wrong
  for Toggle, Pagination's button mode, Field `validate`, Form `onSubmit`, and the virtual
  components.
- Fix: broaden the trigger, add those rules, and point at `theming.md#the-default-theme` as the
  class map.

**F4. Screen-reader testing has never been recorded, yet the README claims conformance.** Area:
accessibility and docs honesty. Severity: **major**.

- Evidence: `backlog/tasks/task-361 - UI-test-kit.md`, AC #2 unchecked ("The screen reader,
  Firefox and WebKit passes are recorded before 0.1.0"; the pass is "parked for the user"). The
  package is at 0.3.0. `docs/README.md` says "**WCAG 2.2 AA.** Every component meets it".
- What goes wrong: users and agents take the claim at face value. Automated checks can't establish
  4.1.2, 1.3.1 or 4.1.3 behaviour in real assistive technology. F5 is a case they miss.
- Fix: run the parked checklist (VoiceOver and Safari, NVDA and Firefox) before the next minor
  release, and until then word the claim as "targets WCAG 2.2 AA; automated and keyboard tested".

**F5. Editable.Preview is a focusable, activatable element with no role, name association or
editability cue.** Area: a11y (WCAG 4.1.2). Severity: **major**.

- Evidence: `packages/ui/src/editable/editable.tsx:375-394` renders
  `<span data-preview tabindex="0">`. CDP AX node on the fixture: `role: generic`, name
  "Q4 Launch Plan", focusable, focused. The ARIA snapshot reads "text: Document title Q4 Launch
  Plan". Enter/Space enters edit mode.
- What goes wrong: a screen-reader user tabs to plain text with no role and no indication it is
  editable. The visible label points (`for`) at the hidden input, not at the preview. There are
  also two tab stops at rest (Preview and the Edit button) that do the same thing.
- Fix: either make the preview non-focusable and rely on `EditTrigger` (with
  `aria-label="Edit Document title"` from the label), or give it `role="button"`,
  `aria-labelledby` pointing at the label and the value, and an `aria-description` such as "Edit".
  Ark's pattern is worth comparing.

**F6. Theme classes are hand-applied, their placement is inconsistent, and mistakes fail
silently.** Area: DX and agents. Severity: **major**.

- Evidence: `docs/theming.md:31-88`, and my scratch screens (section 4).
- What goes wrong: every component has its own rule (Root, Popup, every Popup including
  submenus, or every child). Missing a class gives an unstyled widget with no warning. Agents
  forget them often, because the default UA popover and dialog styles look "fine enough" in a
  screenshot.
- Fix: section 2, recommendation 1.

**F7. Two naming systems: Base UI names (decision-62) versus Ark UI and cmdk names in the M17/M18
components.** Area: API consistency. Severity: **major** (cheap now, a breaking change after 1.0).

- Commit callbacks: `onValueCommitted` (AngleSlider, ColorField, NumberField, Slider) versus
  `onValueCommit` (Editable, `src/editable/editable.tsx:84`).
- Looping: `loopFocus` (Menu, Tabs, Toolbar, ToggleGroup, Accordion, Menubar) versus `loop`
  (Command, `src/command/command.tsx:86`).
- Closing: `closeOnClick` (Menu, Tooltip, NavigationMenu) versus `closeOnSelect` (Command).
- Editable has both `onEditChange` and an alias `onEditingChange` (`src/editable/editable.tsx:80-82`)
  only to make `bind:editing` work.
- State attributes: Ark/Radix-style `data-state="complete|current|incomplete"` (Steps) next to
  Base UI booleans.
- Config passing: plain attributes on the element (`speed`, `spacing`, `auto-fill`,
  `activation-mode`, `timeout`, `target`) versus `data-*` config elsewhere (`data-delay`,
  `data-limit`, `data-loop-focus`).
- What goes wrong: you can't guess a prop name from another component, and agents trained on one
  library mix them up.
- Fix: pick Base UI's names everywhere (decision-62's rule). Rename Editable's `editing` to
  something whose callback follows the `onXChange` rule, or teach `bind:` an alias map.

**F8. A wrong callback type is reported as LUM4002 "island prop is not serializable".** Area: DX.
Severity: **major** for first-time users.

- Evidence: `<Select.Root onValueChange={(v: number) => v} />` in a plain `.tsx` component, with
  no `client:*` directive, gives `error LUM4002: An island prop is not serializable: it is a
  function… or drop the client:* directive`. Unknown props instead give the full union
  `IntrinsicAttributes & ((IslandProps<SelectRootProps> & IslandDirectives) | (SelectRootProps &
  ComponentBindings<…> & NoIslandDirectives))`.
- What goes wrong: the message sends people (and agents) in the wrong direction.
- Cause: in lumiose core, a component's prop type is the union of its island and non-island
  props, and TypeScript blames the wrong branch.
- Fix: only report LUM4002 when a `client:` directive is present; otherwise let TypeScript's error
  through, or re-check against the non-island branch.

**F9. The island-slot mistake passes `lumiose check` and fails only at render.** Area: DX and
agents. Severity: **minor**, since the runtime message is good.

- Evidence: `.local/ui-scratch/src/routes/slot/page.stsx` (an island taking `<Menu.Item>`
  children). `lumiose check` reports "No problems found". The server responds with "Menu parts must
  be inside <Menu.Root>. If this part looks inside, check for an island in between…".
- Fix: a static diagnostic (section 2, recommendation 6).

**F10. The default theme turns the page dark but doesn't paint it.** Area: theming and DX.
Severity: **minor**.

- Evidence: `src/themes/default.css:121-123` sets `:root { color-scheme: light dark }`, and the
  theme never styles `body`. The fixture paints the body itself (`examples/ui-e2e/src/example.css:6-11`);
  installation.md and `create-lumiose --ui` (`packages/create/src/scaffold.ts:79`) don't.
- What goes wrong: in dark mode a fresh app gets the UA canvas (#121212) behind `#000` theme
  surfaces (`.local/reviews/toolbar-1.png`: the toolbar frame is darker than the page). Axe in CI
  then reports Field.Description at 2.52:1, because it computes against white. The contrast table
  in `theming.md` assumes `--lu-background` is the page.
- Fix: the theme sets `background: var(--lu-background); color: var(--lu-foreground)` on `:root`
  or `body`, or installation.md and the scaffold add it.

**F11. Combobox without JavaScript submits nothing and renders an empty input, even with
`defaultValue`.** Area: progressive enhancement. Severity: **minor** (documented, but avoidable).

- Evidence: `docs/combobox.md` ("Without JavaScript … the form gets no value"; "the input is empty
  even with a selected value"). `getItemLabel` is used only in the browser
  (`src/combobox/combobox.tsx:269`).
- What goes wrong: there's a flash of an empty field on every load, and the form is lossy without
  JavaScript.
- Fix: on the server, render `getItemLabel(defaultValue)` (or the matched Item's text when Items
  render first) into the input, plus a hidden `<input name value>` that the element removes when
  it upgrades.

**F12. Steps' Trigger, PrevTrigger and NextTrigger render without JavaScript but do nothing.**
Area: progressive enhancement and docs. Severity: **minor**.

- Evidence: a Playwright run with JavaScript disabled (`.local/reviews/pw/nojs.mjs`): Next is
  visible and clickable, and panel 2 never shows. `src/steps/steps.css` has no
  `:not(:defined)` rule. `docs/steps.md` "Without JavaScript" doesn't mention it, though Clipboard
  and ColorField hide their triggers until `:defined`.
- Also: Prev and Next become `disabled` while focused (`src/steps/steps.script.ts:412-424`).
  Chromium keeps focus on the disabled button (I verified this); other engines may move it to
  `body` (not verified).
- Fix: hide them until `:defined` and say so in the docs. Use `aria-disabled` (the
  `focusableWhenDisabled` approach Button already uses) instead of `disabled`.

**F13. Documented script sizes have drifted.** Area: docs. Severity: **minor**.

Documented versus measured with `node scripts/size.ts`, brotli:

| Component                | Documented | Measured | Drift |
| ------------------------ | ---------- | -------- | ----- |
| Combobox / Autocomplete  | 5.8 kB     | 6.85 kB  | +18%  |
| Number Field             | 2.6 kB     | 3.39 kB  | +30%  |
| Password Field           | 1.4 kB     | 2.62 kB  | +87%  |
| Field                    | 1.7 kB     | 1.99 kB  | +17%  |
| Menu                     | 4.4 kB     | 4.53 kB  | small |
| Menubar                  | 5.5 kB     | 5.65 kB  | small |

No test checks these numbers. Fix: generate them into the pages from `size.ts`, or drop them from
summaries.

**F14. Select claims customizable select in "Safari 26"; it shipped in Safari 27.** Area: docs.
Severity: **minor**.

- Evidence: `docs/select.md:3` and `:233-234`. Can I Use lists `appearance: base-select` as
  unsupported in Safari 3.1–26.6 and supported from 27 ([caniuse](https://caniuse.com/mdn-css_properties_appearance_base-select)).
- The page notes the e2e runs Playwright's WebKit 26.6, whose build may differ from shipping Safari.
- Fix: "Safari 27".

**F15. The theming class table, the one map of "which class goes where", is incomplete.** Area:
docs and agents. Severity: **minor**.

- Evidence: `docs/theming.md:31-88` has no row for `lu-splitter`, `lu-file-upload`,
  `lu-password-field` or `lu-input-group`. `default.css` styles all four (34, 24, 24 and 59
  rules). The MCP `theme` object lists layers and properties but no classes.
- Fix: generate the table from the `default.css` header index, and include the classes in the
  catalog with the part each one belongs on.

**F16. Field without JavaScript leaves the description unlinked, and its own Anatomy invites
that.** Area: a11y and docs. Severity: **minor**.

- Evidence: server HTML for my settings screen. The input has no `aria-describedby` until
  `field.script.ts` runs; after a failed POST it points only at the error. `docs/field.md:250-255`
  advises putting Descriptions *before* the control, but the Anatomy, every example and the
  Styling section put them after.
- Fix: render the control after counting Descriptions (as Dialog.Popup does for Title and
  Description, `src/dialog/dialog.tsx:134-138`), or make the examples follow the advice.

**F17. Field around a RadioGroup or CheckboxGroup renders a `<label for>` pointing at a
non-existent id.** Area: HTML validity. Severity: **nit**.

- Evidence: `<label id="ls3-label" for="ls3-control">` with no `#ls3-control` (checked in the
  browser).
- Fix: drop `for` when the field holds a group (the group already uses `aria-labelledby`).

**F18. The docs' `<footer>` inside Dialog, Popover, Drawer and Card becomes a `contentinfo`
landmark.** Area: a11y. Severity: **nit**.

- Evidence: Chrome's accessibility snapshot of my invite dialog shows `contentinfo` around
  Cancel/Send. With a site footer on the page, that's a duplicate contentinfo (axe best practice).
- Fix: use `<div data-footer>` or `<div role="group">` in the theme contract, or
  `footer[role=none]` in the examples.

**F19. ARIA-in-HTML violations (axe best practice) on the fixtures.**

- `<textarea role="combobox">` in InlineAutocomplete.Textarea (`/inline-autocomplete`). Screen
  readers may treat a combobox as single-line, so multi-line reading suffers.
- `<li role="row">` in the virtualized Combobox grid (`/virtual-pickers`, 15 nodes).

Severity: **minor**. These were the only axe findings across all 48 fixture routes, with JS in
light and dark and with JS stripped (`.local/reviews/axe-fixtures.txt`).

**F20. Parts silently override a caller's `id` on some parts, and the types still accept it.**
Area: DX. Severity: **minor**.

- Evidence: `src/dialog/dialog.tsx:139-147` (`{...rest}` then `id={dialog.popupId}`).
  `DialogPopupProps = JSX.IntrinsicElements["dialog"]`.
- What goes wrong: `<Dialog.Popup id="settings">` plus a `commandfor="settings"` elsewhere fails
  silently.
- Fix: `Omit<…, "id">` on those parts' types, or a dev warning.

**F21. Localisation is per instance.** Area: i18n. Severity: **minor**.

- Evidence: `src/locale/labels.ts`. The M18 components read `lang` from their own props; older
  components need a per-instance `aria-label`, `removeLabel` or children (`docs/README.md:414-429`).
- What goes wrong: a Spanish app must pass `lang="es"` to every Spinner, Clipboard, Editable,
  Steps, Marquee, PasswordField and DateField, and override strings on Toast, Combobox,
  NumberField, Breadcrumb and Pagination by hand.
- Fix: an app-level default (a context provider, or reading the nearest `lang` on the server from
  the layout's `<html lang>` that Lumiose already knows), and move the older labels into the same
  table.

**F22. Vestigial namespaces and mixed flat/namespaced exports.** Area: DX. Severity: **nit**.

- `Switch.Root` and `Checkbox.Root` are namespaces with a single part, since Thumb and Indicator
  were dropped.
- `RadioGroup` is flat while `Radio.Root` is namespaced; `Toggle`, `ToggleGroup`, `Button`,
  `Input`, `Separator` and `Menubar` are flat.
- This is Base UI parity, but here it's pure ceremony. Consider flat `Switch` and `Checkbox`
  aliases.

**F23. A git merge-conflict marker is committed in the theme's header comment.** Area: hygiene.
Severity: **nit**.

- Evidence: `packages/ui/src/themes/default.css:110-116` (`<<<<<<< HEAD … >>>>>>> 9a113173`),
  introduced in 83ae1bc6 and present in `dist/themes/default.css`.
- It's harmless at runtime because it sits inside the comment. Fix: resolve it, and add a CI grep
  for conflict markers.

**F24. `llms-full.txt` is 673 KB (~170k tokens).** Area: agents. Severity: **minor**.

- What goes wrong: no agent can use it whole, and `llms.txt` summaries are long (median 61 words,
  max 115).
- Fix: keep `llms-full.txt` for retrieval only, and shorten the summaries to one sentence each.

### Suspected (not fully verified)

**S1. Out-of-project `@lumiose/ui` builds without its scripts, and only warns.**

- In my scratch app (where the symlink resolves outside the project), `lumiose build` emitted
  `missingClientScript` stubs for every server-page script and only logged warnings
  ("the module that imports it is outside the project and its Lumiose packages").
- A normal npm install is fine. Monorepos that `link:`/`file:` the package, or wrap it in a
  workspace design-system package, may ship pages whose components silently do nothing. I didn't
  test the wrapper case.
- Consider failing the build instead of warning.

**S2. Focus on a disabled Prev/Next (F12) in Firefox and WebKit.** Only Chromium is installed
here.

**S3. The theme is one 126 KB minified file (13 KB brotli).** A page with three components ships
every component's styles. It isn't a bug, but per-component theme files would also enable
recommendation 1.

---

## 4. Friction log (scratch screens in `.local/ui-scratch`)

### Screen 1: settings form with a server action (Field, Select, Switch, RadioGroup, Form)

```tsx
<Form method="post" action="?/save" errors={failed?.errors} values={failed?.values} class="settings">
  <Field.Root name="displayName" class="lu-field">
    <Field.Label>Display name</Field.Label>
    <Field.Control required minlength={2} autocomplete="nickname" class="lu-input" />
    <Field.Description>Shown on your profile and in comments.</Field.Description>
    <Field.Error />
  </Field.Root>
  <Field.Root name="timezone" class="lu-field">
    <Field.Label>Time zone</Field.Label>
    <Select.Root required defaultValue="" class="lu-select">
      <Select.Trigger><Select.Value /></Select.Trigger>
      <Select.Item value="">Choose…</Select.Item>
      …
    </Select.Root>
    <Field.Error />
  </Field.Root>
  <Field.Root name="digest" class="lu-field">
    <label class="lu-label"><Switch.Root class="lu-switch" defaultChecked /> Weekly email digest</label>
    <Field.Description>A summary of activity every Monday.</Field.Description>
  </Field.Root>
  <Field.Root name="theme" class="lu-field">
    <Field.Label>Theme</Field.Label>
    <RadioGroup defaultValue="system" class="lu-fieldset">
      <label><Radio.Root value="light" class="lu-radio" /> Light</label> …
    </RadioGroup>
  </Field.Root>
  <Button type="submit" class="lu-button" data-variant="primary">Save changes</Button>
</Form>
```

What worked: `lumiose check` was clean on the first try. Without JavaScript, the POST came back
with errors in the right fields, `aria-invalid` set, the values refilled, and the Switch correctly
unchecked when left out. That is excellent.

Friction:

- **Fourteen theme classes for four fields.** Learning that a RadioGroup takes `lu-fieldset`, each
  Radio takes `lu-radio`, and a hand-written label takes `lu-label` meant going back and forth to
  `theming.md`.
- **Two shapes for the Switch label, and no recommendation.** The Switch docs show
  `<label><Switch.Root/> …</label>`; Field shows `Field.Label`.
- **Dangling `<label for>` around the RadioGroup** (F17).
- **Description not linked without JavaScript** (F16).
- **`Fieldset.Root class="lu-fieldset"` stretched my submit button to full width**, because it lays
  items out in a column. This is my misuse, but nothing hints at it.
- **Two places to put `name`.** It can go on `Field.Root` or on the control. It's documented, but
  agents will put it on both.

### Screen 2: data toolbar (Toolbar, an island Popover, ToggleGroup, Menu, Tabs, `lu-table`)

```tsx
<Toolbar.Root aria-label="Project tools" class="lu-toolbar">
  <FilterPopover client:load options={["Active", "Paused", "Archived"]} />  {/* island: Popover + Checkbox + count */}
  <Toolbar.Separator />
  <ToggleGroup aria-label="View" defaultValue={["table"]} class="lu-toggle-group">
    <Toggle value="table" class="lu-toggle">Table</Toggle>
    <Toggle value="cards" class="lu-toggle">Cards</Toggle>
  </ToggleGroup>
  <Toolbar.Separator />
  <Menu.Root>
    <Menu.Trigger class="lu-button">Sort</Menu.Trigger>
    <Menu.Popup class="lu-menu"> <Menu.RadioGroup defaultValue="name">…</Menu.RadioGroup> </Menu.Popup>
  </Menu.Root>
</Toolbar.Root>
<Tabs.Root defaultValue="all" class="lu-tabs"> … <div class="lu-table" role="region" tabindex={0} aria-label="Projects"><table>…</table></div> …</Tabs.Root>
```

What worked: the island's trigger joined the Toolbar's roving tabindex (ArrowRight moved from the
island's "Filters" to "Table"). The popover moved focus to its first checkbox, Space updated the
count in the trigger, and Escape returned focus. That's impressive across an island boundary.

Friction:

- **Class placement had to be memorised.** `lu-menu` goes on the Popup, not the Root. `lu-toggle`
  goes on each Toggle, but `Tabs.Tab` needs nothing.
- **The `lu-table` wrapper's ARIA (region, tabindex, label) is copy-paste ceremony** that a
  component should own.
- **The slot mistake passes the checker.** An island `ActionsMenu` that renders `Menu.Root` and
  takes `<Menu.Item>` children from the page passes `lumiose check` and throws at render (F9). The
  error message itself is clear.

### Screen 3: dialog with a form, in an island (Dialog, Form, Field, Combobox, Button)

```tsx
<Dialog.Root bind:open={open}>
  <Dialog.Trigger class="lu-button" data-variant="primary">Invite member</Dialog.Trigger>
  <Dialog.Popup class="lu-dialog">
    <Dialog.Title>Invite a member</Dialog.Title>
    <Dialog.Description>They get an email with a link to join.</Dialog.Description>
    <Form onSubmit={onSubmit} errors={errors()}>
      <Field.Root name="email" class="lu-field"> … <Field.Error /> </Field.Root>
      <Field.Root class="lu-field">
        <Combobox.Root name="role" bind:value={role} class="lu-combobox">
          <Combobox.Label>Role</Combobox.Label>
          <Combobox.Input />
          <Combobox.Trigger aria-label="Show roles" />
          <Combobox.Popup><Combobox.List>{ROLES.map((r) => <Combobox.Item value={r.value}>{r.label}</Combobox.Item>)}</Combobox.List></Combobox.Popup>
        </Combobox.Root>
      </Field.Root>
      <footer>
        <Dialog.Close class="lu-button">Cancel</Dialog.Close>
        <Button type="submit" class="lu-button" data-variant="primary">Send invite</Button>
      </footer>
    </Form>
  </Dialog.Popup>
</Dialog.Root>
```

What worked: the client-side error from an `errors` signal appeared in the field with
`aria-invalid` and a description. I picked the role with the keyboard (the combobox's
`aria-activedescendant` followed). Enter submitted, the dialog closed, and focus returned to the
trigger. Axe was clean with the dialog and the listbox open.

Friction:

- **The Combobox's label part competes with Field's.** It has its own `Label`, so it's unclear
  whether `Field.Label` or `Combobox.Label` belongs inside a Field.
- **The icon-only `Combobox.Trigger` needs an `aria-label` you must remember.** The theme draws
  the icon only when the trigger is `:empty`.
- **The theme contract's `<footer>` became a `contentinfo` landmark** (F18).
- **A wrong callback type got a misleading error.** While experimenting, I typed
  `onValueChange={(v: number) => …}` and got LUM4002 about island serialization (F8).

### Base UI / Radix habits (type-check results)

`Dialog.Portal`, `Dialog.Backdrop`, `Menu.Positioner`, `Switch.Thumb`, `defaultOpen`, `render`,
`className` and `Tabs.Root defaultValue={0}` are all caught with readable errors (`className` even
says "use `class` instead"). Good. The exception is a mistyped callback (F8).

---

## 5. Doc accuracy table

Method:

- All 57 component pages: every API-table prop was compared with the part's own TS props
  (`.local/reviews/props-diff.mjs`), and documented defaults with JSDoc defaults
  (`defaults-diff.mjs`).
- Sampled pages: I also compared Anatomy with the rendered HTML, and documented behaviour and
  no-JS claims with what I observed.

| Component                 | Result                                                                                                                                                                                                                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dialog                    | Checked, matches: props, Anatomy versus rendered HTML, 1.5 kB size, no-JS open (verified), focus return (verified). `<footer>` landmark side effect (F18).                                                                                                                                |
| Menu                      | Props and defaults match; Anatomy matches the fixture HTML; no-JS open verified. Size 4.4 versus 4.53 kB.                                                                                                                                                                                |
| Tabs                      | Props match; panels `tabindex=0` as documented. No-JS: selection doesn't change (documented). MCP misplaces Tab/Panel props (F1).                                                                                                                                                         |
| Combobox                  | Props match. Size 5.8 versus 6.85 kB (F13). Shared `PlacementProps` JSDoc says `align` defaults to `"center"` (`src/placement/placement.ts:16`); the real default and the docs say `"start"`, so the IDE hover is wrong. MCP misplacement and type mangling (F1).                            |
| Autocomplete              | Props match; size drift (F13); MCP drops `open`, `onOpenChange`, `required`, `disabled`.                                                                                                                                                                                                  |
| Select                    | Props match; "Safari 26" wrong (F14).                                                                                                                                                                                                                                                    |
| Field                     | Props match. Size 1.7 versus 1.99 kB. Anatomy and examples contradict the no-JS advice (F16). Dangling `for` with groups (F17).                                                                                                                                                           |
| Form                      | Checked, matches: `errors` and `values` refill verified without JavaScript.                                                                                                                                                                                                              |
| Switch                    | Checked, matches (rendering and Field wiring verified).                                                                                                                                                                                                                                  |
| Toolbar                   | Props and defaults match (`focusableWhenDisabled` defaults to `true` on Button and Input). MCP puts them on Root (F1). Roving across islands verified.                                                                                                                                      |
| Toggle Group / Toggle     | Matches. A lone Toggle needs an island (documented; no client script, per `size.ts`).                                                                                                                                                                                                    |
| Number Field              | Props match; size 2.6 versus 3.39 kB; MCP drops 7 Root props.                                                                                                                                                                                                                            |
| Password Field            | Props match; size 1.4 versus 2.62 kB; missing from the theming class table (F15).                                                                                                                                                                                                       |
| Steps                     | Props match. No-JS section omits that the buttons are inert and visible (F12). MCP puts `index` on Root.                                                                                                                                                                                 |
| Editable                  | Props match (including the `onEditingChange` alias). Docs don't flag the role-less preview (F5).                                                                                                                                                                                         |
| Command                   | Props match. MCP puts item props on Popup and drops the `open` row.                                                                                                                                                                                                                      |
| Toast                     | Checked, matches: `role="status"`, `aria-atomic`, "Notifications (F6)" label, 5000 ms default, VoiceOver word-joiner trick present.                                                                                                                                                       |
| Tooltip / Preview Card / Popover | Delay defaults (600/0, 600/300, 300/0) match the source.                                                                                                                                                                                                                         |
| Splitter                  | ARIA matches (`role=separator`, `aria-valuenow`/min/max, `aria-controls`). Missing from the theming table (F15).                                                                                                                                                                         |
| Angle Slider              | Matches (`role=slider`, `aria-valuetext="45°"`, hidden native input).                                                                                                                                                                                                                    |
| File Upload / Input Group | Missing from the theming table (F15); props otherwise match.                                                                                                                                                                                                                             |
| Theming                   | Class table incomplete (F15). Body/background guidance missing (F10).                                                                                                                                                                                                                    |
| README                    | "Every component meets WCAG 2.2 AA" overstates without a screen-reader pass (F4). The Status column says "Available" on every row, which is noise. The "in development, with those components" hedge in Approach is stale.                                                                |

**Readability against `apps/web/CONTRIBUTING.md` ("Writing docs pages").** The UI docs break
several of the house rules:

- **Rule 1** (lead with a runnable example): every component page opens with imports, then an
  Anatomy fragment, then API tables. The Example section comes fourth. The decision-64 template
  and the writing guide conflict; one should give way.
- **Rule 3** (at most three short sentences before the code): summaries alone have a median of 61
  words.
- **Rule 5** (platform notes as callouts): browser-version and script-size facts are inline in the
  summaries and prose.
- **Rule 7** (a page reads in a few minutes, about 600 words): the median component page is about
  1,100 words. Combobox is 3,560, Menu 2,970, Popover 2,220 and Theming 3,670.
- **Two writing styles.** The early pages are terse and precise. The M17/M18 pages (Color Field,
  Marquee, Steps, Editable) drift into implementation and marketing vocabulary ("crisp",
  "compositor scrolling", "forward-compatible", "VoiceOver repeat `\u00A0`").

---

## 6. Other things worth reviewing next

- **Screen-reader pass.** Run the parked TASK-361 checklist with VoiceOver/Safari and NVDA/Firefox,
  starting with Editable, InlineAutocomplete (textarea combobox), Steps, Marquee, Command in a
  Dialog, and Toast inside a modal.
- **Firefox and shipping Safari.** Real browsers, not Playwright builds: the anchor-positioning
  fallback, the classic select fallback, and `closedby` missing in Safari.
- **A naming pass before 1.0.** Reconcile the Ark-style names (F7), and write the rule into
  DESIGN.md so new components can't drift.
- **Generate or test the doc facts.** Sizes, the theming class table, the MCP catalog against the
  TS types, browser-support versions in one data file, and a CI conflict-marker grep.
- **A user-facing test kit.** None exists (TASK-361 is the internal e2e). Apps would benefit from
  Playwright helpers or locators (`openMenu`, `chooseOption`) and a note on testing islands that
  use these components.
- **Monorepo and linked installs.** Script loading when `@lumiose/ui` resolves outside the project
  (S1).
- **CSS weight.** Per-component theme files, and whether Lumiose's shared stylesheet
  (core + theme + layout = 154 KB minified in my build) should split.
- **Security.** Form `values` with a whole `FormData` serializes every field into the HTML (the
  docs warn about this). It belongs in the pre-minor security review (decision-56).
- **App-level i18n default** (F21) and RTL in real Safari (TASK-418 is open).

### What I could not verify

- Anything needing Firefox or real Safari, or a real screen reader.
- Production script loading in a normal npm install (my scratch build hit S1 because of its
  symlinked layout).
- Behaviour on touch devices.
- Whether auto-importing core CSS from components works with Lumiose's SSR CSS collection.
- I didn't run the Playwright e2e suites or `pnpm check`.
