# Testing

> Use Playwright to open popups, choose items, read submitted values and check accessibility in an app that uses `@lumiose/ui`.

```sh
pnpm add -D @playwright/test @axe-core/playwright
pnpm exec playwright install chromium
```

> **Experimental** — The names in `@lumiose/ui/testing` may change in a minor release until 1.0.
> Import them only in Playwright tests. Only `expectAccessible` needs `@axe-core/playwright`.

## Run against a build

```ts check
// playwright.config.ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "e2e",
  use: { reducedMotion: "reduce" },
  webServer: {
    command: "lumiose build && lumiose preview --port 4173",
    port: 4173,
  },
});
```

Run `pnpm exec playwright test`. The server port supplies the base URL.
See [Testing Lumiose apps](https://lumiose.dev/docs/concepts/testing/#end-to-end)
for the Playwright setup.

## Test a form

```ts check
// e2e/profile.spec.ts
import { expect, test } from "@playwright/test";
import {
  chooseMenuItem,
  chooseOption,
  expectAccessible,
  fieldError,
  formData,
  openMenu,
} from "@lumiose/ui/testing";

test("a profile needs an email", async ({ page }) => {
  await page.goto("/profile");
  const actions = page.getByRole("button", {
    name: "Actions",
  });
  const menu = await openMenu(actions);
  await expect(menu).toHaveAccessibleName("Actions");
  await chooseMenuItem(actions, "Edit");

  await chooseOption(page.getByLabel("City"), "Porto");
  await page.getByRole("button", { name: "Save" }).click();
  const email = page.getByLabel("Email");
  await expect(email).toBeFocused();
  await expect.poll(() => fieldError(email)).toBe("Enter your email.");
  expect(await formData(page.locator("form"))).toMatchObject({ city: ["opo"] });
  await expectAccessible(page);
});
```

Pass a Playwright locator for the control. Each helper appears as a step in the report
and uses the project's timeouts. The helpers wait for surrounding `lu-*` elements to upgrade.
Islands replay early clicks and input, so there's no hydration wait.

## Open and close

```ts check
import { test } from "@playwright/test";
import { chooseMenuItem, closePopup, openPopup, waitForUpgrade } from "@lumiose/ui/testing";

test("share by keyboard", async ({ page }) => {
  await page.goto("/files");
  const keys = { keyboard: true };
  const button = (name: string) => page.getByRole("button", { name });
  const info = await openPopup(button("Details"), keys);
  await closePopup(info, { ...keys, by: "close" });
  await chooseMenuItem(button("Actions"), "Share", "Email", keys);
  const to = page.getByLabel("To");
  await waitForUpgrade(to);
  await to.pressSequentially("Ada");
});
```

Actions use the pointer by default. Pass `{ keyboard: true }` last to use the component's keys.
Use `waitForUpgrade(locator)` before your own keyboard steps.

- `openPopup(trigger, options?)` returns the visible [Dialog](dialog.md), alert dialog,
  [Drawer](drawer.md), [Popover](popover.md) or [Command](command.md) popup.
- `openMenu(trigger, options?)` returns the visible [Menu](menu.md), [Menubar](menubar.md)
  menu or submenu. For a [Context Menu](context-menu.md), pass its area for a right-click
  or Shift+F10. Both open helpers leave an open popup open and check `aria-expanded`
  where the script maintains it.
- `closePopup(popup, options?)` checks that the popup hides. Escape (default) and
  `by: "close"` (the first Close part) check focus returns to a linked trigger.
  `by: "outside"` needs a pointer and leaves focus where the click lands.

## Choose an item

```ts check
import { test } from "@playwright/test";
import { chooseOption } from "@lumiose/ui/testing";

test("find a city", async ({ page }) => {
  await page.goto("/profile");
  await chooseOption(page.getByLabel("City"), /^Porto/, {
    query: "po",
    keyboard: true,
  });
});
```

Use exact accessible names or regular expressions.

- `chooseMenuItem(trigger, name, ...path, options?)` opens each submenu in turn.
  It checks that a plain item closes the menu or that a checkbox or radio changes
  to the expected checked state.
- `chooseOption(control, label, options?)` replaces the [Select](select.md) selection,
  including on a multiple select. It works with classic and customizable selects
  and ignores option copies inside `selectedcontent`.
- For a [Combobox](combobox.md), [Autocomplete](autocomplete.md) or Command input, it
  types `query` (defaults to the label, required for a regular expression) and picks the
  listbox option. It checks the Combobox selection and, for single values and Autocomplete,
  the closed list and input text. A Command can navigate. Assert its result in the test.

## Read the form

- `formData(form)` returns `Promise<Record<string, string[]>>`. Each name has an array
  in submission order, even for one value. It includes hidden inputs and files by name.
- `fieldError(control)` returns `Promise<string | null>`. It joins the visible
  [Field.Error](field.md) messages linked to an invalid control, skipping descriptions.
  Poll for `null` after correcting the value. Browser messages follow the browser language.

## Check accessibility

```ts check
import { test } from "@playwright/test";
import { expectAccessible } from "@lumiose/ui/testing";

test("both themes", async ({ page }) => {
  await page.goto("/profile");
  await expectAccessible(page.getByRole("main"), {
    colorSchemes: ["light", "dark"],
  });
});
```

`expectAccessible(pageOrLocator, options?)` checks the page or one subtree after finite
animations finish. The installed axe version supplies the rules for `WCAG_AA_TAGS`
(`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), the same tags as the UI suite.
Failures list each affected node and attach `axe-results.json`. Results needing review
appear as annotations without failing the test.

| Option         | Default | Description                                   |
| -------------- | ------- | --------------------------------------------- |
| `colorSchemes` | Current | Check each scheme, then restore the original. |
| `exclude`      | `[]`    | CSS selectors of subtrees to omit.            |
| `disableRules` | `[]`    | Axe rule ids to omit.                         |

> **Manual checks** — Try the keyboard and a screen reader too.
> [Accessibility](accessibility.md) lists the coverage and gaps.

## Without JavaScript

```ts check
import { test } from "@playwright/test";
import { closePopup, openMenu } from "@lumiose/ui/testing";

test.use({ javaScriptEnabled: false });

test("the native menu opens", async ({ page }) => {
  await page.goto("/files");
  const trigger = page.getByRole("button", {
    name: "Actions",
  });
  const menu = await openMenu(trigger, { keyboard: true });
  await closePopup(menu);
});
```

The upgrade wait switches off. Open by keyboard to test focus return, since a
pointer click leaves buttons unfocused in some browsers. Native popups, menu links, Select and server-rendered
field errors still work. Context Menu, scripted menu actions, suggestions, Command
actions, `formData` and axe need JavaScript. To check a submission without it, submit
the form and inspect the request or the resulting URL.
