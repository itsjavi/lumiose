// Field, Fieldset, Form, Input, Checkbox, Checkbox Group, Radio Group and Switch (TASK-365 to
// TASK-368): native controls that submit, reset and validate without JavaScript; Field's script
// showing validation in the fields (timing, messages, focus, aria-invalid and aria-describedby);
// server errors from a form action; the parent checkbox, indeterminate and read-only; radio and
// switch semantics; the sync with signals in an island; and WCAG 2.2 AA with the default theme
// (doc-9 sections 1, 10 to 12, 15 and 17).
import { expect, test, type Page } from "@playwright/test";
import {
  axDescription,
  axe,
  clipped,
  focusRing,
  lastNavLink,
  SCHEMES,
  smallTargets,
  TEXT_SPACING,
} from "./a11y.ts";

/** Puts the whole page right to left. */
const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

const lumioseWarnings = (page: Page) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("LUM")) warnings.push(message.text());
  });
  return warnings;
};

const username = (page: Page) => page.getByRole("textbox", { name: "Username" });
const email = (page: Page) => page.getByRole("textbox", { name: "Email" });
const submitButton = (page: Page) => page.getByRole("button", { name: "Sign up" });

/** The /form page, with Field's script running (it links the descriptions). */
async function ready(page: Page) {
  await page.goto("/form");
  await expect(username(page)).toHaveAccessibleDescription(/At least 3 characters/);
}

/**
 * Waits for /form/island to hydrate: its "Set every signal" button answers. The server HTML
 * already shows the same values, so nothing else tells.
 */
async function hydrated(page: Page) {
  const handle = page.getByRole("textbox", { name: "Handle" });
  await expect(async () => {
    await page.getByTestId("set-signals").click();
    await expect(handle).toHaveValue("grace", { timeout: 250 });
  }).toPass();
}

/** Fills every required control with valid values. */
async function fillValid(page: Page, name = "ada") {
  await username(page).fill(name);
  await email(page).fill("ada@example.com");
  await page.getByRole("radio", { name: "Small" }).check();
  await page.getByRole("checkbox", { name: "I accept the terms" }).check();
}

/** Fills every control with values other than the defaults, and "taken" as the username. */
async function fillTaken(page: Page) {
  await fillValid(page, "taken");
  await page.getByRole("combobox", { name: "Plan" }).selectOption("free");
  await page.getByRole("checkbox", { name: "olives" }).check();
  await page.getByRole("checkbox", { name: "cheese" }).uncheck();
  await page.getByRole("radio", { name: "Extra large" }).check();
  await page.getByRole("switch", { name: "Newsletter" }).uncheck();
}

/** After the failed submission: the error, and every control as the user left it (TASK-430). */
async function expectRefilled(page: Page) {
  await expect(page.getByText("That username is taken.")).toBeVisible();
  await expect(username(page)).toHaveValue("taken");
  await expect(email(page)).toHaveValue("ada@example.com");
  await expect(page.getByRole("combobox", { name: "Plan" })).toHaveValue("free");
  await expect(page.getByRole("checkbox", { name: "olives" })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: "cheese" })).not.toBeChecked();
  await expect(page.getByRole("radio", { name: "Extra large" })).toBeChecked();
  await expect(page.getByRole("switch", { name: "Newsletter" })).not.toBeChecked();
  await expect(page.getByRole("checkbox", { name: "I accept the terms" })).toBeChecked();
}

test.describe("a failed action keeps what the user entered (TASK-430)", () => {
  test("with JavaScript", async ({ page }) => {
    await ready(page);
    await fillTaken(page);
    await submitButton(page).click();
    await expectRefilled(page);
  });

  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("the page renders back filled in", async ({ page }) => {
      await page.goto("/form");
      await fillTaken(page);
      await submitButton(page).click();
      await expectRefilled(page);
    });
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the browser validates, the form submits, and the server's errors come back", async ({
    page,
  }) => {
    await page.goto("/form");
    // The browser's own validation blocks the empty form.
    await submitButton(page).click();
    await expect(page).toHaveURL(/\/form$/);
    expect(
      await username(page).evaluate((el) => (el as HTMLInputElement).validity.valueMissing),
    ).toBe(true);

    await fillValid(page, "taken");
    await submitButton(page).click();
    const error = page.getByText("That username is taken.");
    await expect(error).toBeVisible();
    await expect(username(page)).toHaveAttribute("aria-invalid", "true");
    await expect.poll(() => axDescription(username(page))).toMatch(/That username is taken\./);

    await fillValid(page);
    await submitButton(page).click();
    const saved = page.getByTestId("saved");
    await expect(saved).toContainText("username=ada");
    await expect(saved).toContainText("toppings=cheese");
    await expect(saved).toContainText("size=s");
    await expect(saved).toContainText("locked=on");
    // Disabled controls and the parent checkbox are not submitted.
    await expect(saved).not.toContainText("disabled-switch");
  });
});

test.describe("Field and Form", () => {
  test("a submit attempt shows each problem in its field and focuses the first", async ({
    page,
  }) => {
    await ready(page);
    await submitButton(page).click();
    await expect(page).toHaveURL(/\/form$/);
    await expect(username(page)).toBeFocused();
    await expect(username(page)).toHaveAttribute("aria-invalid", "true");
    await expect
      .poll(() => axDescription(username(page)))
      .toMatch(/At least 3 characters.*(fill out|fill in)/i);
    await expect.poll(() => axDescription(email(page))).toBe("Enter your email.");
    await expect(page.getByText("Enter an email like ada@example.com.")).toBeHidden();
    await expect(page.getByText("Choose a size.")).toBeVisible();
    await expect(page.getByRole("radiogroup", { name: "Size" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    await expect(page.getByRole("checkbox", { name: "I accept the terms" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );

    // Once shown, errors follow the value.
    await username(page).fill("ab");
    await expect.poll(() => axDescription(username(page))).toMatch(/lengthen|at least 3/i);
    await username(page).fill("abc");
    await expect(username(page)).not.toHaveAttribute("aria-invalid");
    await expect
      .poll(() => axDescription(username(page)))
      .toBe('At least 3 characters. Try "taken".');
    await email(page).fill("ada");
    await expect
      .poll(() => axDescription(email(page)))
      .toBe("Enter an email like ada@example.com.");
  });

  test('validationMode="onBlur" shows an error when the field is left, a missing value once edited', async ({
    page,
  }) => {
    await ready(page);
    await email(page).focus();
    await page.keyboard.press("Tab");
    await expect(email(page)).not.toHaveAttribute("aria-invalid");
    await email(page).fill("ada");
    await page.keyboard.press("Tab");
    await expect(email(page)).toHaveAttribute("aria-invalid", "true");
    await expect
      .poll(() => axDescription(email(page)))
      .toBe("Enter an email like ada@example.com.");
    // The default mode waits for a submit attempt.
    await username(page).fill("a");
    await page.keyboard.press("Tab");
    await expect(username(page)).not.toHaveAttribute("aria-invalid");
  });

  test("a server error shows in its field and goes away when the value changes", async ({
    page,
  }) => {
    await ready(page);
    await fillValid(page, "taken");
    await submitButton(page).click();
    await expect(page.getByText("That username is taken.")).toBeVisible();
    await expect(username(page)).toHaveAttribute("aria-invalid", "true");
    await expect.poll(() => axDescription(username(page))).toMatch(/That username is taken\./);
    await username(page).fill("ada");
    await expect(page.getByText("That username is taken.")).toBeHidden();
    await expect(username(page)).not.toHaveAttribute("aria-invalid");
  });

  test("a valid form submits every value, and reset restores the defaults and clears errors", async ({
    page,
  }) => {
    await ready(page);
    await submitButton(page).click();
    await expect(page.getByText("Choose a size.")).toBeVisible();
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(page.getByText("Choose a size.")).toBeHidden();
    await expect(username(page)).not.toHaveAttribute("aria-invalid");

    await fillValid(page);
    await page.getByLabel("Plan").selectOption("free");
    await submitButton(page).click();
    const saved = page.getByTestId("saved");
    await expect(saved).toContainText("username=ada");
    await expect(saved).toContainText("email=ada%40example.com");
    await expect(saved).toContainText("plan=free");
    await expect(saved).toContainText("newsletter=on");
    await expect(saved).toContainText("terms=on");
    await expect(saved).not.toContainText("disabled-switch");
  });
});

test.describe("Checkbox, Checkbox Group, Radio Group and Switch", () => {
  test("Space toggles a checkbox and a switch; a label click does too; Enter does not", async ({
    page,
  }) => {
    await ready(page);
    const terms = page.getByRole("checkbox", { name: "I accept the terms" });
    await terms.focus();
    await page.keyboard.press(" ");
    await expect(terms).toBeChecked();
    await page.getByText("I accept the terms").click();
    await expect(terms).not.toBeChecked();
    const newsletter = page.getByRole("switch", { name: "Newsletter" });
    await expect(newsletter).toBeChecked();
    await newsletter.focus();
    await page.keyboard.press(" ");
    await expect(newsletter).not.toBeChecked();
    await page.keyboard.press("Enter");
    await expect(newsletter).not.toBeChecked();
    await expect(page.getByRole("switch", { name: "Off for now" })).toBeDisabled();
  });

  test("indeterminate from the server, and read-only", async ({ page }) => {
    await ready(page);
    const beta = page.getByRole("checkbox", { name: "Beta features" });
    await expect(beta).toBeChecked({ indeterminate: true });
    await beta.click();
    await expect(beta).toBeChecked();
    const locked = page.getByRole("checkbox", { name: "Locked setting" });
    await expect(locked).toHaveAttribute("aria-readonly", "true");
    await locked.click();
    await locked.press(" ");
    await page.getByText("Locked setting").click();
    await expect(locked).toBeChecked();

    // A read-only radio group: focus moves, the checked radio does not change.
    const region = page.getByRole("radiogroup", { name: "Region (locked)" });
    await expect(region).toHaveAttribute("aria-readonly", "true");
    await region.getByRole("radio", { name: "Europe" }).focus();
    await page.keyboard.press("ArrowDown");
    await expect(region.getByRole("radio", { name: "Europe" })).toBeChecked();
    await region.getByRole("radio", { name: "Americas" }).click();
    await expect(region.getByRole("radio", { name: "Europe" })).toBeChecked();
  });

  test("the parent checkbox checks the group and follows it", async ({ page }) => {
    await ready(page);
    const group = page.getByRole("group", { name: "Toppings" });
    const all = group.getByRole("checkbox", { name: "All toppings" });
    const box = (name: string) => group.getByRole("checkbox", { name, exact: true });
    await expect(all).toBeChecked({ indeterminate: true });
    await all.click();
    await expect(all).toBeChecked();
    for (const name of ["cheese", "olives", "peppers"]) await expect(box(name)).toBeChecked();
    await box("olives").click();
    await expect(all).toBeChecked({ indeterminate: true });
    await all.click();
    await all.click();
    await expect(all).not.toBeChecked();
    await expect(box("cheese")).not.toBeChecked();
    await expect(all).not.toHaveAttribute("name");
  });

  test("a parent with disabled checkboxes: Base UI's cycle, one count (TASK-458)", async ({
    page,
  }) => {
    await page.goto("/form/parent");
    const group = page.getByRole("group", { name: "Extras" });
    const all = group.getByRole("checkbox", { name: "All extras" });
    const box = (name: string) => group.getByRole("checkbox", { name, exact: true });
    const state = () =>
      group
        .locator("input:not([data-parent])")
        .evaluateAll((boxes: HTMLInputElement[]) => boxes.map((each) => each.checked));
    // Three of four, the candles disabled and unchecked: mixed.
    await expect(all).toBeChecked({ indeterminate: true });
    // The user's choice: sauce and napkins.
    await box("Cutlery").click();
    expect(await state()).toEqual([true, true, false, false]);
    // Mixed → all (the enabled ones), all → none (the disabled napkins stay), none → the choice.
    await all.click();
    expect(await state()).toEqual([true, true, true, false]);
    // The script counts the disabled candles as the server does: still mixed, not checked.
    await expect(all).toBeChecked({ indeterminate: true });
    await all.click();
    expect(await state()).toEqual([false, true, false, false]);
    await all.click();
    expect(await state()).toEqual([true, true, false, false]);
    await expect(all).toBeChecked({ indeterminate: true });
  });

  test("a radio group: one tab stop, arrows move and select, disabled radios are skipped", async ({
    page,
  }) => {
    await ready(page);
    const group = page.getByRole("radiogroup", { name: "Size" });
    await expect(group).toHaveAttribute("aria-required", "true");
    const radio = (name: string) => group.getByRole("radio", { name });
    await page.getByRole("checkbox", { name: "peppers" }).focus();
    await page.keyboard.press("Tab");
    await expect(radio("Small")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(radio("Medium")).toBeFocused();
    await expect(radio("Medium")).toBeChecked();
    // Large is disabled: on to Extra large, then around to Small.
    await page.keyboard.press("ArrowDown");
    await expect(radio("Extra large")).toBeChecked();
    await page.keyboard.press("ArrowRight");
    await expect(radio("Small")).toBeChecked();
    await page.keyboard.press("ArrowUp");
    await expect(radio("Extra large")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(radio("Small")).toBeChecked();
    await page.keyboard.press("Tab");
    await expect(group.getByRole("radio").first()).not.toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(radio("Small")).toBeFocused();
  });

  test("Tab and Shift+Tab reach an enabled radio when the checked radio is disabled (Base UI #6193)", async ({
    page,
  }) => {
    await ready(page);
    await page.evaluate(() => {
      const wrap = document.createElement("div");
      wrap.innerHTML = `<button type="button" id="before-cd">Before CD</button>
        <fieldset role="radiogroup" aria-label="Checked disabled">
          <input type="radio" name="cd-plan" id="cd-a" value="a" checked disabled>
          <input type="radio" name="cd-plan" id="cd-b" value="b">
          <input type="radio" name="cd-plan" id="cd-c" value="c">
        </fieldset>
        <button type="button" id="after-cd">After CD</button>`;
      document.body.append(wrap);
    });
    await page.locator("#before-cd").focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("#cd-b")).toBeFocused();
    await expect(page.getByRole("radiogroup", { name: "Checked disabled" })).not.toHaveAttribute(
      "tabindex",
    );
    await page.keyboard.press("Tab");
    await expect(page.locator("#after-cd")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(page.locator("#cd-b")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(page.locator("#before-cd")).toBeFocused();
    await expect(page.getByRole("radiogroup", { name: "Checked disabled" })).not.toHaveAttribute(
      "tabindex",
    );
  });
});

test.describe("in an island", () => {
  test("bind:value and bind:checked keep signals in sync both ways", async ({ page }) => {
    const warnings = lumioseWarnings(page);
    await page.goto("/form/island");
    const state = page.getByTestId("form-state");
    await expect(state).toHaveText(
      "handle: ada, agree: false, dark: true, colours: red, size: m, saved: none",
    );
    // The signals drive the controls (and this waits for the island to hydrate).
    await hydrated(page);
    await expect(page.getByRole("textbox", { name: "Handle" })).toHaveValue("grace");
    await expect(page.getByRole("checkbox", { name: "I agree" })).toBeChecked();
    await expect(page.getByRole("switch", { name: "Dark mode" })).not.toBeChecked();
    await expect(page.getByRole("checkbox", { name: "red" })).not.toBeChecked();
    await expect(page.getByRole("checkbox", { name: "blue" })).toBeChecked();
    await expect(page.getByRole("checkbox", { name: "All colours" })).toBeChecked({
      indeterminate: true,
    });
    await expect(page.getByRole("radio", { name: "Small" })).toBeChecked();

    // The controls write the signals back.
    await page.getByRole("textbox", { name: "Handle" }).fill("lin");
    await page.getByRole("checkbox", { name: "I agree" }).uncheck();
    await page.getByRole("switch", { name: "Dark mode" }).click();
    await page.getByRole("checkbox", { name: "All colours" }).click();
    await page.getByRole("radio", { name: "Medium" }).check();
    await expect(state).toHaveText(
      "handle: lin, agree: false, dark: true, colours: red green blue, size: m, saved: none",
    );
    expect(warnings).toEqual([]);
  });

  test("validate sets the field's message; submit() brings the action's errors to the field", async ({
    page,
  }) => {
    const warnings = lumioseWarnings(page);
    await page.goto("/form/island");
    const handle = page.getByRole("textbox", { name: "Handle" });
    await hydrated(page);
    await handle.fill("a b");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(handle).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("No spaces, please.")).toBeVisible();
    await expect(handle).toBeFocused();

    await handle.fill("admin");
    await expect(page.getByText("No spaces, please.")).toBeHidden();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("That handle is reserved.")).toBeVisible();
    await expect(handle).toHaveAttribute("aria-invalid", "true");
    await expect(page).toHaveURL(/\/form\/island$/);

    await handle.fill("linus");
    await expect(page.getByText("That handle is reserved.")).toBeHidden();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByTestId("form-state")).toContainText("saved: linus");
    expect(warnings).toEqual([]);
  });
});

const login = (page: Page) => page.getByRole("textbox", { name: "Login" });
const validity = (page: Page) => page.getByTestId("login-validity");
const checks = (page: Page) => page.getByTestId("login-checks");

test.describe("a form reset in an island (TASK-424)", () => {
  test("an Error's text stays live: the next action error shows", async ({ page }) => {
    await page.goto("/form/island");
    const handle = page.getByRole("textbox", { name: "Handle" });
    await hydrated(page);
    await handle.fill("a b");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("No spaces, please.")).toBeVisible();
    // Resetting an <output> replaces its text in Firefox and WebKit; the runtime keeps the
    // Error out of the reset (TASK-425).
    await handle.evaluate((el) => (el as HTMLInputElement).form!.reset());
    await expect(page.getByText("No spaces, please.")).toBeHidden();
    await handle.fill("admin");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("That handle is reserved.")).toBeVisible();
  });
});

test.describe("a form action's error that repeats (TASK-429)", () => {
  test("shows again after an edit hid it, with aria-invalid and the description", async ({
    page,
  }) => {
    await page.goto("/form/island");
    const handle = page.getByRole("textbox", { name: "Handle" });
    const error = page.getByText("That handle is reserved.");
    await hydrated(page);
    await handle.fill("admin");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(error).toBeVisible();
    // An edit hides the server's error; the same value fails the same way again.
    await handle.fill("admin2");
    await expect(error).toBeHidden();
    await expect(handle).not.toHaveAttribute("aria-invalid");
    await handle.fill("admin");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(error).toBeVisible();
    await expect(handle).toHaveAttribute("aria-invalid", "true");
    const id = await error.getAttribute("id");
    await expect(handle).toHaveAttribute("aria-describedby", new RegExp(`\\b${id}\\b`));
  });
});

test.describe("bound values follow a form reset (TASK-435)", () => {
  const INITIAL =
    "name: ada, agree: false, dark: true, colours: red, size: m, plan: free, seats: 2, volume: 40, fruit: apple, topic: signals, code: none";
  test("every control's signal takes its reset value", async ({ page }) => {
    await page.goto("/form/reset");
    const state = page.getByTestId("reset-state");
    await expect(state).toHaveText(INITIAL);
    // Signals changed while the island runs (the controls follow them), then a native reset.
    await expect(async () => {
      await page.getByTestId("change-signals").click();
      await expect(state).toContainText("name: grace", { timeout: 250 });
    }).toPass();
    await expect(state).toHaveText(
      "name: grace, agree: true, dark: false, colours: green blue, size: s, plan: pro, seats: 5, volume: 80, fruit: pear, topic: routing, code: 1234",
    );
    await page.getByRole("textbox", { name: "Name" }).fill("linus");
    await expect(state).toContainText("name: linus");
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(state).toHaveText(INITIAL);
    await expect(page.getByRole("textbox", { name: "Name" })).toHaveValue("ada");
    await expect(page.getByRole("combobox", { name: "Fruit" })).toHaveValue("Apple");
  });
});

test.describe("live <output> text through a form reset (TASK-425)", () => {
  // Firefox and WebKit replace an output's children on a reset, even with the same text; the
  // runtime keeps such outputs out of it, so the text node it updates stays in place.
  test("a reset button keeps the output's text node, which goes on updating", async ({ page }) => {
    await page.goto("/form/island");
    await hydrated(page);
    await expect(checks(page)).toHaveText("checks: 1");
    const text = await checks(page).evaluateHandle((el) => el.lastChild!);
    await login(page).fill("ada");
    await expect(checks(page)).toHaveText("checks: 2");
    await page.getByRole("button", { name: "Reset login" }).click();
    await expect(login(page)).toHaveValue("");
    // The reset checks the default value again: the count goes on in the same text node.
    await expect(checks(page)).toHaveText("checks: 3");
    expect(await checks(page).evaluate((el, node) => el.lastChild === node, text)).toBe(true);
    await expect(checks(page)).not.toHaveAttribute("form");
  });
});

test.describe("async validate and Field.Validity (TASK-405)", () => {
  test("the latest edit's verdict wins: a slower, older check is dropped", async ({ page }) => {
    const warnings = lumioseWarnings(page);
    await page.goto("/form/island");
    await expect(validity(page)).toHaveText("unchecked");
    await hydrated(page);
    // The check of the empty value at the start: quiet, the field is not checked yet.
    await expect(checks(page)).toHaveText("checks: 1");
    await expect(validity(page)).toHaveText("unchecked");
    await login(page).fill("slowpoke");
    await expect(validity(page)).toHaveText("checking");
    await expect(page.locator("lu-field").filter({ has: login(page) })).toHaveAttribute(
      "data-validating",
      "",
    );
    // The slow check started; a newer edit answers first.
    await expect(checks(page)).toHaveText("checks: 2");
    await login(page).fill("ada");
    await expect(validity(page)).toHaveText("valid");
    await page.waitForTimeout(500);
    await expect(validity(page)).toHaveText("valid");
    await expect(page.getByText("slowpoke is taken.", { exact: true })).toBeHidden();
    await expect(login(page)).not.toHaveAttribute("aria-invalid");
    expect(warnings).toEqual([]);
  });

  test("typing waits for the debounce; a taken login shows and blocks the submit", async ({
    page,
  }) => {
    await page.goto("/form/island");
    await hydrated(page);
    await expect(checks(page)).toHaveText("checks: 1");
    // Field.Validity's element re-renders on its own: the control stays the same node (TASK-415).
    await login(page).evaluate((el) => ((window as any).loginControl = el));
    await login(page).pressSequentially("taken", { delay: 30 });
    await expect(page.getByText("taken is taken.", { exact: true })).toBeVisible();
    // One check for five keystrokes.
    await expect(checks(page)).toHaveText("checks: 2");
    await expect(validity(page)).toHaveText("invalid: taken is taken.");
    expect(await login(page).evaluate((el) => el === (window as any).loginControl)).toBe(true);
    await expect(login(page)).toHaveAttribute("aria-invalid", "true");
    // Playwright's accessible description leaves `<output>` out: ask Chromium's tree.
    await expect.poll(() => axDescription(login(page))).toMatch(/taken is taken\./);
    await page.getByRole("button", { name: "Check login" }).click();
    await expect(login(page)).toBeFocused();
    await expect(page.getByText("taken is taken.", { exact: true })).toBeVisible();
    // A reset clears the check, and checks the default value again, quietly.
    await login(page).evaluate((el) => (el as HTMLInputElement).form!.reset());
    await expect(validity(page)).toHaveText("unchecked");
    await expect(checks(page)).toHaveText("checks: 3");
    expect(await login(page).evaluate((el) => (el as HTMLInputElement).validationMessage)).toBe("");
    await expect(validity(page)).toHaveText("unchecked");
  });
});

test.describe("a synchronous validate inside the debounce window (TASK-459)", () => {
  test("a submit within the window runs the check, and a failing one blocks it", async ({
    page,
  }) => {
    await page.goto("/form/island");
    await hydrated(page);
    const promo = page.getByRole("textbox", { name: "Promo code" });
    const submits = page.getByTestId("promo-submits");
    // The check waits a second after the last key; a script submits the form at once (an
    // auto-submit), with focus still in the field, so no `change` runs it first.
    await promo.pressSequentially("ab1");
    await promo.evaluate((input: HTMLInputElement) => input.form!.requestSubmit());
    await expect(page.getByText("Letters only.", { exact: true })).toBeVisible();
    await expect(promo).toHaveAttribute("aria-invalid", "true");
    await expect(promo).toBeFocused();
    await page.waitForTimeout(200);
    await expect(submits).toHaveText("submits: 0");
    // Valid, it submits.
    await promo.fill("abc");
    await promo.evaluate((input: HTMLInputElement) => input.form!.requestSubmit());
    await expect(submits).toHaveText("submits: 1");
  });
});

test.describe("uncheckedValue (TASK-405)", () => {
  test("a switch that is off submits its uncheckedValue; a disabled one submits nothing", async ({
    page,
  }) => {
    await ready(page);
    await fillValid(page);
    await page.getByRole("switch", { name: "Newsletter" }).uncheck();
    await submitButton(page).click();
    const saved = page.getByTestId("saved");
    await expect(saved).toContainText("newsletter=off");
    await expect(saved).not.toContainText("disabled-switch");
  });
});

test.describe("WCAG 2.2 AA with the default theme (doc-9 section 17)", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes, with and without errors (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await ready(page);
      expect(await axe(page)).toEqual([]);
      await submitButton(page).click();
      await expect(page.getByText("Choose a size.")).toBeVisible();
      expect(await axe(page)).toEqual([]);
      await page.goto("/form/island");
      await expect(page.getByRole("textbox", { name: "Handle" })).toHaveValue("ada");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("focus is visible on every control (2.4.7)", async ({ page }) => {
    await ready(page);
    await lastNavLink(page).focus();
    for (const name of ["Username", "Email"]) {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("textbox", { name })).toBeFocused();
      expect(await focusRing(page)).toBe("2px solid");
    }
    for (const control of [
      page.getByRole("checkbox", { name: "All toppings" }),
      page.getByRole("radio", { name: "Small" }),
      page.getByRole("switch", { name: "Newsletter" }),
    ]) {
      await control.focus();
      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Tab");
      await expect(control).toBeFocused();
      expect(await focusRing(page)).toBe("2px solid");
    }
  });

  test("controls are at least 24 by 24 CSS pixels (2.5.8)", async ({ page }) => {
    await ready(page);
    expect(await smallTargets(page.locator("form"))).toEqual([]);
  });

  test("the form reflows at 320 CSS pixels with text spacing (1.4.10, 1.4.12)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await ready(page);
    await page.addStyleTag({ content: TEXT_SPACING });
    await submitButton(page).click();
    const form = page.locator("form");
    const box = (await form.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await clipped(form)).toEqual([]);
  });

  test("a server-rendered form page loads Field's and the checkbox script only", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "dev", "the dev server always loads Vite's client");
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(new URL(request.url()).pathname);
    });
    await ready(page);
    expect(scripts.toSorted()).toEqual([
      expect.stringMatching(/\/checkbox\.script-[\w-]+\.js$/),
      expect.stringMatching(/\/field\.script-[\w-]+\.js$/),
    ]);
    await expect(page.locator("script[data-l-islands]")).toHaveCount(0);
  });
});

test.describe("right to left (TASK-385)", () => {
  test("a radio group's Arrow Left goes to the next radio", async ({ page }) => {
    await ready(page);
    await rtl(page);
    const group = page.getByRole("radiogroup", { name: "Size" });
    const radio = (name: string) => group.getByRole("radio", { name });
    await radio("Small").focus();
    await page.keyboard.press("ArrowLeft");
    await expect(radio("Medium")).toBeFocused();
    await expect(radio("Medium")).toBeChecked();
    // Past the disabled Large; left to right, Arrow Left from Small would go to Extra large.
    await page.keyboard.press("ArrowLeft");
    await expect(radio("Extra large")).toBeChecked();
    await page.keyboard.press("ArrowRight");
    await expect(radio("Medium")).toBeChecked();
  });
});

for (const javaScriptEnabled of [true, false]) {
  test.describe(javaScriptEnabled ? "with JavaScript" : "without JavaScript", () => {
    test.use({ javaScriptEnabled });

    test("a parent's aria-controls names its checkboxes (TASK-458)", async ({ page }) => {
      await page.goto("/form/parent");
      const group = page.getByRole("group", { name: "Extras" });
      const boxes = group.locator("input:not([data-parent])");
      await expect(boxes).toHaveCount(4);
      const ids: string[] = [];
      for (let i = 0; i < 4; i++) ids.push((await boxes.nth(i).getAttribute("id")) ?? "");
      expect(ids.every(Boolean)).toBe(true);
      await expect(group.getByRole("checkbox", { name: "All extras" })).toHaveAttribute(
        "aria-controls",
        ids.join(" "),
      );
    });
  });
}
