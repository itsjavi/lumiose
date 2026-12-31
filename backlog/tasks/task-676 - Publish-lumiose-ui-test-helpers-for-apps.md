---
id: TASK-676
title: Publish @lumiose/ui test helpers for apps
status: Done
assignee: []
created_date: '2026-12-30T23:36:53Z'
updated_date: '2026-12-31T13:40:57Z'
field_updated_at:
  status: '2026-12-31T13:40:57.223Z'
  content: '2026-12-31T13:40:57.223Z'
labels:
  - ui
  - test
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-14
  - doc-16
decisions:
  - decision-105
priority: medium
type: feature
ordinal: 669000
workflow_history:
  - at: '2026-12-30T23:36:55Z'
    status: To Do
  - at: '2026-12-31T13:16:23Z'
    from: To Do
    status: In Progress
  - at: '2026-12-31T13:22:38Z'
    checked: {ac: [1]}
  - at: '2026-12-31T13:38:31Z'
    checked: {ac: [2, 3, 4]}
  - at: '2026-12-31T13:40:57Z'
    from: In Progress
    status: Done
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
decision-105. Apps get no testing help. The internal helpers in examples/ui-e2e/e2e/a11y.ts aren't published, and packages/ui/scripts/build.ts leaves test helpers out (doc-14 section 6). TASK-361 is the internal kit.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The entry or package name, its API and its test-runner dependency are approved on this task
- [x] #2 Helpers cover opening and choosing in Menu, Select, Combobox and Command, and checking names, focus and FormData
- [x] #3 The accessibility checks use the same axe rules as the internal suite
- [x] #4 A docs page covers the helpers and the skill links it
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Read the internal kit (examples/ui-e2e/e2e/a11y.ts, TASK-361) and how the ui-e2e specs drive each component.
2. Spike the packaging and upgrade-wait claims under .local/ (throwaway).
3. Write the API proposal (functions, accessibility checks, packaging, tests, docs, open questions) in the implementation notes for the user's approval (AC #1).
4. After approval: build src/testing/, the compiled ./testing export, the pack rule and smoke test, testing.e2e.ts, the Testing page and the skill section.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
## API proposal: `@lumiose/ui/testing` (2026-12-31, for approval)

Draft for the user's approval (AC #1). Nothing is built yet. It follows Q1: an `@lumiose/ui/testing`
entry, Playwright as an optional peer dependency, plain async functions that take Playwright
locators. The open questions at the end need a decision before implementation.

### How every helper behaves

- **Input.** It takes the locator a user would aim at: the trigger, the input, the `<select>`, the
  control. Only the accessibility checks take a `Page`. A locator that matches the wrong kind of
  element throws with what was found, e.g. `openMenu: the trigger has no popovertarget; is it a
  Menu.Trigger?`.
- **Finding the popup.** It follows the wiring the parts render, as attributes only: `commandfor`
  (Dialog, Drawer, modal Popover), `popovertarget` (Menu, Popover, Command's popup), `aria-controls`
  (Combobox, Autocomplete, Command input, Tabs).
- **Waiting for the script.** Before acting, it waits until no `lu-*` element around the locator
  is still waiting for its definition: `locator.locator("xpath=ancestor-or-self::*")` and
  `page.locator(":not(:defined)")` have no match in common. Playwright's selector engine runs this,
  not a page script. The limit is the project's `expect` timeout, and on timeout it fails with
  "the component's script has not upgraded it". Where the page runs no script
  (`matchMedia("(scripting: none)")`), it does not wait (open question 5).
- **No hydration wait.** Islands replay clicks and input that come before they hydrate (lumiose
  `concepts/testing`), so the helpers never wait for an island.
- **Pointer first.** It acts as a pointer user: a click on the trigger, typing into a combobox, a
  click on the option (open question 2). Keyboard contracts stay in the components' own suites, and
  an app tests its keys with `page.keyboard`.
- **Assertions.** They use the app's `expect` from `@playwright/test`, with its timeouts.
- **Report steps.** Each helper runs as a boxed `test.step` (`openMenu "Actions"`), so the report
  shows it and a failure points at the caller's line.
- **Return value.** The locator of what it opened, where there is one. Otherwise nothing.

### Functions

Shipped first (v1) are the ones marked **1**. The ones marked **2** come in a later minor once v1
is in use. Everything not listed is left to plain Playwright, and the Testing page shows how.

#### Script readiness

```ts
/** Waits until the lu-* elements around `locator` are upgraded (defined); not where scripts are off. */
export function waitForUpgrade(locator: Locator): Promise<void>; // 1
```

Every helper below calls it. It is exported for an app's own steps, such as typing into a Combobox
with `page.keyboard`.

#### Opening and closing popups

```ts
/** Dialog, Alert Dialog, Drawer, Popover, Command's popup: opens it and returns the popup. */
export function openPopup(trigger: Locator): Promise<Locator>; // 1

/** Menu.Trigger, a Menubar trigger, a submenu trigger, or a Context Menu trigger area: returns the menu. */
export function openMenu(trigger: Locator): Promise<Locator>; // 1

/** Closes `popup` with Escape (default), its Close part, or a press outside it. */
export function closePopup(
  popup: Locator,
  options?: { by?: "escape" | "close" | "outside" },
): Promise<void>; // 1
```

- `openPopup` clicks the trigger unless the popup already shows. It asserts that the popup is
  visible, and `aria-expanded="true"` where the trigger has the attribute.
- `openMenu` does the same for menus, and asserts `role="menu"`. On a Context Menu trigger area, it
  right-clicks at the area's centre. On a submenu trigger, it clicks the item.
- `closePopup`:
  - With `"close"`, it presses the part with `command="close"` or `popovertargetaction="hide"`
    inside the popup.
  - It asserts that the popup is hidden.
  - After `"escape"` and `"close"`, it also asserts that focus went back to the trigger it finds by
    the popup's id. A press outside leaves focus where the press landed, as the platform does.

#### Choosing

```ts
/** Opens the menu and presses the item; more names follow submenus: ("Share", "Email"). */
export function chooseMenuItem(
  trigger: Locator,
  ...path: [string | RegExp, ...(string | RegExp)[]]
): Promise<void>; // 1

/** Chooses the option named `label` in a Select, Combobox, Autocomplete or Command. */
export function chooseOption(
  control: Locator,
  label: string | RegExp,
  options?: { query?: string },
): Promise<void>; // 1
```

`chooseMenuItem` matches items of any `menuitem*` role by accessible name, exact for a string. It
asserts that the menu closed after a plain item. After a checkbox or radio item, it asserts the
new `aria-checked` instead.

`chooseOption` acts by the kind of control:

- **Select (`<select>`).** It calls `selectOption({ label })`, which works with the classic and the
  customizable select (`appearance: base-select`). On a `multiple` select it replaces the
  selection.
- **Combobox and Autocomplete** (the input of an `lu-combobox`):
  1. It waits for the upgrade.
  2. It types `query` into the input, or the label when `query` is left out. A `RegExp` label
     needs a `query`.
  3. It clicks the option in the listbox the input controls.
  4. It asserts the option has `aria-selected="true"`. For a single value, it also asserts that the
     list closed and the input shows the label.
- **Command** (the input of an `lu-command`): it types, then clicks the option. The option runs its
  action or follows its link, so nothing more is asserted.

Spike: `chooseOption` with a Combobox ("Porto" on /combobox), a customizable Select ("Lemon") and a
Command link option ("Dialog fixture", which navigated). After the Combobox choice, the value was
in the form's data as `city=opo`.

#### Forms

```ts
/** What `form` would submit now (`new FormData(form)`), hidden inputs included; files by name. */
export function formData(form: Locator): Promise<Record<string, string[]>>; // 1 (shape: open question 3)

/** The visible Field.Error text of `control` while it is aria-invalid; null when it is valid. */
export function fieldError(control: Locator): Promise<string | null>; // 1

/** Focuses `control`, replaces its text by typing `value`, then Tab: what a user's edit commits. */
export function fillField(control: Locator, value: string): Promise<void>; // 2

/** The accessible description, `<output>` text included (Playwright's own matcher leaves it out). */
export function accessibleDescription(locator: Locator): Promise<string>; // 2
```

- **`formData`** shows what Combobox, Number Field and Slider submit: their values are in hidden
  inputs that `toHaveValue` cannot see. It runs `new FormData` in the page, so it needs page
  JavaScript. A no-JS test submits and checks the request or the URL instead.
- **`fieldError`** reads attributes only, so it also works on server errors without JavaScript. It
  takes the `aria-describedby` ids of `control`, keeps the `<output>`s that are not `hidden`, and
  joins their text. Field descriptions are left out.
  - Use it with `expect.poll(() => fieldError(email)).toBe("Enter your email.")` and
    `.toBeNull()`.
  - A browser message, such as "Please fill out this field.", is in the browser's language.
- **`fillField`** types where `fill` would set the value, because Number Field's Firefox path needs
  keystrokes (TASK-361). The Tab runs Field's `onBlur` validation and Number Field's commit.
- **`accessibleDescription`** is the internal `axDescription`: Chromium's computation through CDP,
  and elsewhere the `aria-describedby` text.

Not proposed:

- **Submitting.** `getByRole("button", { name: "Save" }).click()` already does it.
- **Names.** Use `toHaveAccessibleName`.
- **Focus.** Use `toBeFocused`. `closePopup` checks that focus returns.

#### Other components (all 2)

```ts
/** Selects the tab and returns its panel (aria-controls), asserting aria-selected and the panel shown. */
export function selectTab(tab: Locator): Promise<Locator>;

/** Moves a Slider thumb to `value` with its arrow, Home and End keys; fails if it cannot get there. */
export function setSliderValue(thumb: Locator, value: number): Promise<void>;
```

Toggle and Toggle Group (`click` and `aria-pressed`), Number Field (`fillField`), Steps, Tooltip
and Preview Card (`hover`) get no helper: Playwright's own actions are as short.

#### Accessibility checks

```ts
/** The axe tags of @lumiose/ui's own suites: WCAG 2.0, 2.1 and 2.2, A and AA. */
export const WCAG_AA_TAGS: readonly string[]; // 1: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]

export interface AccessibleOptions {
  /** CSS selectors axe leaves out, such as a third-party widget. */
  exclude?: string[];
  /** Axe rule ids to turn off. */
  disableRules?: string[];
  /** Runs once per scheme, emulated, then restores the page's. Default: the current scheme only. */
  colorSchemes?: ("light" | "dark")[];
}

/** Fails on axe's WCAG A and AA violations in the page, or under the locator. */
export function expectAccessible(target: Page | Locator, options?: AccessibleOptions): Promise<void>; // 1

/** WCAG 2.4.7 and 1.4.11: the focused element (`target`, if given) shows a ring or fill at 3:1. */
export function expectFocusVisible(target?: Locator): Promise<void>; // 2

/** WCAG 1.4.10 and 1.4.12: at the size (default 320 by 256), nothing scrolls sideways or is cut off. */
export function expectReflow(
  page: Page,
  options?: { width?: number; height?: number; textSpacing?: boolean; scope?: Locator },
): Promise<void>; // 2

/** Forced colours: emulated, every control keeps a visible edge; skips where the engine can't emulate. */
export function expectForcedColors(target: Page | Locator): Promise<void>; // 2
```

`expectAccessible`:

- **Rules.** It runs `@axe-core/playwright` with `WCAG_AA_TAGS`, the same tags as
  `examples/ui-e2e/e2e/a11y.ts` and `apps/web` (AC #3). The internal `a11y.ts` then imports
  `WCAG_AA_TAGS` from the entry, so the tags have one source. The rule set follows the installed
  axe version; the repository pins 4.14.1. axe's own `target-size` rule (tagged `wcag22aa`) covers
  WCAG 2.5.8.
- **Scope.** On a locator, axe includes only that element. The helper marks it with a temporary
  attribute, as `axDescription` does.
- **Animations.** It waits for the running animations of the page to finish
  (`document.getAnimations()`) before it analyses, so colours are never sampled halfway through a
  fade. The internal suite gets the same effect from `reducedMotion: "reduce"`, and the docs
  recommend that setting too.
- **Report.** A failure lists one line per node, `rule: target: why (helpUrl)`, with the full axe
  results attached as `axe-results.json` (`test.info().attach`). Axe's "needs review" results are
  added to the test's annotations and do not fail it.
- **Not exposed.** The internal 24 by 24 measurement (`smallTargets`) is stricter than WCAG, which
  allows smaller targets with spacing.

The **2** checks, `expectFocusVisible`, `expectReflow` and `expectForcedColors`, port `focusRing`
with `focusFill`, `clipped` with `TEXT_SPACING`, and `forcedColorsIssues`. `expectFocusVisible`
waits because `focusRing` reads `outline` only: an app theme that draws its focus ring with
`box-shadow` would fail where it passes WCAG. It needs `box-shadow` support first.

### Packaging

- **Sources.** `packages/ui/src/testing/`: `index.ts`, `upgrade.ts`, `popups.ts`, `choose.ts`,
  `forms.ts`, `a11y.ts`.
  - They are plain TypeScript with erasable syntax only, and no `lumiose`, JSX or compiler imports.
  - The directory is not `src/test/`, which holds the internal Vitest helpers that the build leaves
    out.
- **Exports.**
  - Workspace: `"./testing": "./src/testing/index.ts"`.
  - Published (`publishConfig.exports`):
    `"./testing": { "types": "./dist/testing/index.d.ts", "default": "./dist/testing/index.js" }`.
- **Compiled JavaScript, not sources.** This is the one compiled entry of a package that otherwise
  ships `.tsx`.
  - Spike: Playwright 1.63 on Node 26 refused a `.ts` entry under `node_modules` ("Stripping types
    is currently unsupported for files under node_modules"). The same entry as `.js` plus `.d.ts`
    loaded.
  - In the workspace, the `.ts` source is fine: pnpm's symlink resolves outside `node_modules`.
    Spiked, it loaded.
- **Peer dependencies.**

  ```json
  "peerDependencies": { "lumiose": "workspace:^", "@playwright/test": ">=1.50.0 <2", "@axe-core/playwright": "^4.10.0" },
  "peerDependenciesMeta": { "@playwright/test": { "optional": true }, "@axe-core/playwright": { "optional": true } }
  ```

  - **Why a peer.** The helpers must use the app's own `@playwright/test`: `test.step` and
    `test.info()` belong to the runner that runs the test, and a second copy fails with "called
    outside a test".
  - **Why optional.** An app that never imports `./testing` gets no warning.
  - **Loading axe.** `@axe-core/playwright` loads with a dynamic `import()` inside the accessibility
    checks, so the other helpers work without it. When it is missing, the check fails with "needs
    @axe-core/playwright: pnpm add -D @axe-core/playwright".
  - **Version ranges.** Both lower bounds are to be confirmed with one smoke run at those versions
    before release. CI tests the pinned 1.63.0 and 4.14.1.
  - **Development dependencies.** Both packages also become development dependencies of
    `@lumiose/ui`, for its type check.
- **Node.** The entry runs in the test runner, so it needs Lumiose's Node 24 or later. axe's own
  floor is 22.12.
- **Kept out of app bundles.**
  - Nothing in `.` or a component entry imports `./testing`.
  - The entry has no side effects and no CSS.
  - App code that imports it by mistake pulls `@playwright/test` into a browser build, and that
    build fails loudly. No extra guard is proposed.
- **`packages/ui/scripts/build.ts`.**
  1. It copies `src/` to `dist/` as now, also leaving out `src/testing/`.
  2. It runs `tsc -p tsconfig.testing.json`, which extends `tsconfig.build.json` (`rootDir`
     `src/testing`, `outDir` `dist/testing`, declarations, `rewriteRelativeImportExtensions`).
- **`scripts/pack.ts`.** `@lumiose/ui` stays a `SOURCE_PACKAGES` member, so its component exports
  may name `.tsx`. A new rule requires the exports in a `NODE_ENTRIES` list (`@lumiose/ui`:
  `./testing`) to name `.js` and `.d.ts` files. `pack.test.ts` covers the rule.
- **Smoke test.** `scripts/fixtures/pack-ui/e2e/ui.e2e.ts` imports `@lumiose/ui/testing` from the
  packed tarball, and the smoke app adds `@axe-core/playwright` at the version `examples/ui-e2e`
  pins. That proves the published entry loads, resolves its peers and works under `lumiose dev` and
  `lumiose preview`.
- **Unchanged.**
  - `size.ts` measures components only.
  - The entry is not a component, so it gets no `catalog.json` entry.
  - The `docs-imports` test checks the Testing page's imports against the workspace export.

### How it is tested in the repository

- **Spec.** `examples/ui-e2e/e2e/testing.e2e.ts` runs every helper against the existing fixture
  pages: menu, context-menu, menubar, dialog, drawer, popover, command, combobox, autocomplete,
  select, form, tabs and slider. It runs in the `dev` and `build` projects, and in Firefox and
  WebKit through the ui-browsers workflow.
- **Failing cases.** Each helper also gets one:
  - a locator of the wrong kind, with its message;
  - in the no-JS project, `openMenu` and `fieldError` work, and `chooseOption` on a Combobox fails
    with the upgrade message;
  - `expectAccessible` fails on a violation the test injects (an unlabelled input), and its message
    lists the node.
- **The internal suite.** `a11y.ts` imports `WCAG_AA_TAGS` (and later the ported checks) from
  `@lumiose/ui/testing`. The internal suite then exercises the published code too.
- **Published entry.** The pack smoke test above checks it.
- **Docs examples.** The Testing page's `ts check` examples type-check against the entry
  (`packages/cli`'s docs examples test).

### Docs

`packages/ui/docs/testing.md` (topic `ui/testing`), following `apps/web/CONTRIBUTING.md`:

1. **Summary.** What the helpers do, and that they work with Playwright only.
2. **Install.** `pnpm add -D @playwright/test @axe-core/playwright`, and a `playwright.config.ts`
   with `webServer` running `lumiose build` and `lumiose preview` and with
   `reducedMotion: "reduce"`. It links lumiose `concepts/testing`.
3. **Example.** One test that:
   - opens a menu and chooses an item;
   - chooses a Combobox option;
   - submits, then checks `fieldError` and `formData`;
   - ends with `expectAccessible(page)`.
4. **How the helpers act.** Pointer first, the upgrade wait, no hydration wait, timeouts, steps in
   the report.
5. **API.** Per group: signature, the components it supports, what it does, what it asserts, what
   it returns.
6. **Accessibility checks.** The tags, the rules that follow the installed axe, and the report. It
   also says what automation can't cover (screen readers, the manual criteria), with a link to
   `accessibility.md`.
7. **Without JavaScript.** Which helpers work there and which need the script.
8. **Browser support.**
   - Customizable select is Chromium and WebKit only; elsewhere `chooseOption` uses the classic
     select.
   - Forced-colours emulation is missing in some engines.
   - `accessibleDescription` is exact in Chromium only.
9. **Related.** `accessibility.md`, lumiose `concepts/testing`, the component pages.

Links to it:

- `packages/ui/docs/README.md` (the guide list);
- `accessibility.md` ("Test your app");
- lumiose `concepts/testing.md` (End to end: "with @lumiose/ui, see `ui/testing`").

Regenerate with `pnpm --filter @lumiose/ui docs:gen` and `pnpm --filter lumiose docs:gen`.

For agents:

- **The skill.** `uiSkillFile()` in `packages/cli/src/agents/index.ts` gets a short "8. Test"
  section (AC #4): import from `@lumiose/ui/testing`, the v1 names in one line, read `ui/testing`
  (`npx lumiose docs ui/testing` or `docs_get("ui/testing")`). `agents.test.ts` follows.
- **The MCP server.** `docs_get("ui/testing")` reads the page as soon as it exists, and
  `ui_components` stays components only.

### Open questions

1. **The v1 function set and names.**
   - (a) As above: `waitForUpgrade`, `openPopup`, `openMenu`, `closePopup`, `chooseMenuItem`,
     `chooseOption`, `formData`, `fieldError`, `expectAccessible`, `WCAG_AA_TAGS`.
   - (b) Per-component names (`chooseSelectOption`, `chooseComboboxOption`, `runCommand`) instead
     of one `chooseOption`.
   - (c) A smaller first cut: menus, `chooseOption` and `expectAccessible` only.

   Suggested: (a). One `chooseOption` matches Q1's example and the shared `role="option"` model.
2. **Keyboard or pointer.**
   - (a) Pointer only in v1; keys through `page.keyboard`.
   - (b) A `{ keyboard: true }` option on the open and choose helpers, which drives the APG keys
     instead.
   - (c) Keyboard only.

   Suggested: (a). The components' own suites prove the keys, and (b) can be added later without a
   breaking change.
3. **`formData`'s shape.**
   - (a) `Record<string, string | string[]>`, with an array only when a name repeats. It is
     ambiguous: in the spike, a multiple Combobox with one tag gave `tags: "ui"`.
   - (b) `[name, value][]` entries, exact and in order:
     `toContainEqual(["city", "opo"])`.
   - (c) `Record<string, string[]>`, always arrays:
     `toMatchObject({ city: ["opo"] })`.

   Suggested: (c). It is unambiguous and still allows a partial match.
4. **Field checks.**
   - (a) Readers that the test polls: `fieldError(control)` returns `string | null`, used with
     `expect.poll`.
   - (b) Assertion helpers: `expectFieldError(control, message)` and `expectFieldValid(control)`.
   - (c) Custom matchers through `expect.extend`
     (`await expect(control).toHaveFieldError("…")`). These are not plain functions (Q1).

   Suggested: (a). Readers return values; only the accessibility checks are `expect*`.
5. **Without JavaScript.**
   - (a) The helpers skip the upgrade wait where the page runs no script, so the popup helpers and
     `fieldError` work in `javaScriptEnabled: false` tests. The script-only ones (Combobox,
     Command, `formData`) fail with a clear message.
   - (b) Always wait: no-JS tests use plain Playwright.
   - (c) An option, `{ scripts: false }`.

   Suggested: (a). Not yet checked: how to detect that in Firefox and WebKit, where `evaluate`
   may not run with JavaScript off. There, an evaluate that fails would count as no script.
6. **The axe dependency.**
   - (a) `@axe-core/playwright` as an optional peer, loaded on use.
   - (b) `axe-core` as a regular dependency of `@lumiose/ui`, injected by the helpers. Every app
     would install it, tests or not.
   - (c) `axe-core` as an optional peer, injected by the helpers.

   Suggested: (a). It is the library the internal suite uses, and the app picks the axe version.
7. **Stability.**
   - (a) The entry ships in the next `@lumiose/ui` minor, marked experimental on its page: names
     may change in a minor until 1.0.
   - (b) It ships as stable as the components.

   Suggested: (a).

### Spike (throwaway, `.local/`, not committed)

Checked against the `examples/ui-e2e` dev server, in Chromium with Playwright 1.63, on Node 26:

- A `.ts` export under `node_modules` fails to load in Playwright; `.js` plus `.d.ts` loads, and so
  does a `.ts` export reached through a workspace symlink.
- `:defined` and `:not(:defined)` work in Playwright's selector engine. The upgrade wait above
  resolved on /menu, and timed out with its message with JavaScript off.
- In no-JS Chromium, `page.evaluate` still runs and `matchMedia("(scripting: none)")` is `true`.
- These worked on the fixture pages:
  - `openMenu` and `chooseMenuItem` on /menu ("Help" went to `#help`);
  - `chooseOption` on the City Combobox, the Fruit Select (customizable) and the Command input;
  - `fieldError` on /form ("Enter your email.", the browser's "Please fill out this field.", and
    `null` once fixed);
  - `formData`;
  - `expectAccessible` on /menu.
- Not checked: Firefox and WebKit (only Chromium is installed here), the Playwright and axe lower
  bounds, the `box-shadow` focus rings, and the 2 helpers.

Implemented the approved experimental @lumiose/ui/testing entry. The workspace uses the TypeScript sources. The tarball ships six JavaScript modules with declarations, because Node cannot strip types under node_modules. Playwright >=1.50.0 <2 and @axe-core/playwright ^4.10.0 are optional peers. Only expectAccessible imports axe. The fixture shares WCAG_AA_TAGS. The new guide is available through lumiose docs ui/testing and the lumiose-ui skill. The component catalog stayed unchanged.

Checked the 20 Playwright cases in Chromium dev and build and WebKit build, including the corrected no-script case. Native menu links take Enter directly when scripts are off because Tab can skip links. Open by keyboard when checking focus return on browsers that leave clicked buttons unfocused. Firefox stopped before running tests with “Could not find profile folder”, including with a fresh profile. Check Firefox in Linux CI.

Passed UI typecheck and fixture check, 1,250 UI tests, 69 docs, skill and website tests, 54 script tests, lint (existing warnings), UI and framework docs generation and checks. Verified the guide at 1280px. pack:check --smoke checked 16 tarballs, including the UI entry, and the packed app passed in dev and preview. The final no-script adjustment was built and exercised separately. No compiler rebuild or full pnpm check.

Tested pinned Playwright 1.63.0 and axe 4.14.1. The minimum pair 1.50.0 and 4.10.0 passed a packed-entry smoke test with Node 24, a CommonJS runner config and installed Chromium, including the missing-axe case. Playwright 1.50 stalled on an ESM config even without the UI import. Its own declarations need skipLibCheck with TypeScript 7. The packed consumer also type-checked with TypeScript 5.9 without that flag.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
On main: `@lumiose/ui/testing` (experimental) exports waitForUpgrade, openPopup, openMenu, closePopup, chooseMenuItem, chooseOption, formData (always arrays), fieldError (a reader), expectAccessible and WCAG_AA_TAGS. Helpers act with the pointer by default and with `{ keyboard: true }` through each component's keys, skip the script wait when the page runs no script (script-only helpers say they need JavaScript), and run as named test steps. The entry ships six compiled JavaScript modules with declarations (packages/ui/scripts/build.ts compiles src/testing with tsconfig.testing.json); optional peers `@playwright/test >=1.50.0 <2` and `@axe-core/playwright ^4.10.0`, axe loaded only for a check; examples/ui-e2e/e2e/a11y.ts imports WCAG_AA_TAGS from it. Docs: packages/ui/docs/testing.md, links from README, accessibility.md and lumiose's concepts/testing, and a Test section in the lumiose-ui skill. Checked: after rebase 1,285 UI tests, site/skill/docs tests (106), typecheck, theme and docs checks, the UI build; before rebase testing.e2e.ts in Chromium dev and build and WebKit build (20 each), pack:check --smoke (16 packages). Not checked: Firefox (its profile folder was missing). Playwright 1.50's ESM loader stalled on its own; the lowest peers passed with a CommonJS runner and need skipLibCheck under TypeScript 7.
<!-- SECTION:FINAL_SUMMARY:END -->

## Questions & answers

<!-- SECTION:QUESTIONS:BEGIN -->
### Q1

Asked 2026-12-31T00:09:42Z

> How should the app test helpers ship, and in what style?

Answered 2026-12-31T00:09:42Z

> User, 2026-12-30: an `@lumiose/ui/testing` entry of the package, with Playwright as an optional peer dependency. Plain async functions that take Playwright locators, e.g. `openMenu(locator)`, `chooseOption(locator, "Spain")`, `expectAccessible(page)`.

### Q2

Asked 2026-12-31T13:22:36Z

> The API proposal in the implementation notes: its seven open questions.

Answered 2026-12-31T13:22:37Z

> User, 2026-12-31:
> 1. Functions: as proposed. First release: waitForUpgrade, openPopup, openMenu, closePopup, chooseMenuItem, chooseOption, formData, fieldError, expectAccessible, WCAG_AA_TAGS; later: fillField, selectTab, setSliderValue, accessibleDescription, expectFocusVisible, expectReflow, expectForcedColors.
> 2. Input: pointer by default, with a `{ keyboard: true }` option from the start that drives the same action through the keys in each component's keyboard table.
> 3. `formData(form)` returns `Record<string, string[]>`, always arrays.
> 4. Field checks are readers (`fieldError(control)` returns the text or null).
> 5. When the page runs no script, the helpers skip the script wait; script-only helpers fail with a message that says they need JavaScript.
> 6. Axe: `@axe-core/playwright` as an optional peer dependency, loaded only when a check runs.
> 7. Ships as experimental until 1.0.
<!-- SECTION:QUESTIONS:END -->
