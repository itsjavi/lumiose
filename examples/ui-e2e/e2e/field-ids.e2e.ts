import { expect, test, type Page } from "@playwright/test";
import { axe } from "./a11y.ts";
import { composition, entries } from "./composition.ts";

/** A label in a wrapper before a control with its own id, and a Description after it (TASK-690). */
async function checkHandle(page: Page) {
  const handle = page.locator("#handle");
  await expect(handle).toHaveAccessibleName("Handle");
  await expect(handle).toHaveAccessibleDescription("Shown on your profile.");
  await page.getByText("Handle", { exact: true }).click();
  await expect(handle).toBeFocused();
}

async function checkNames(page: Page) {
  for (const [selector, name] of [
    ["#plan", "Plan"],
    ["#start", "Start date"],
    ["#accent", "Accent"],
    ["input[name=notes]", "Notes"],
  ] as const) {
    const control = page.locator(selector);
    await expect(control).toHaveAccessibleName(name);
    const field = page.locator("lu-field").filter({ has: control });
    const id = await control.getAttribute("id");
    await expect(field.locator("label")).toHaveAttribute("for", id!);
    await expect(field.locator("output")).toHaveAttribute("for", id!);
  }
}

test("upgrades the server field and hydrates both label orders", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" || message.text().includes("LUM4006"))
      errors.push(message.text());
  });
  await page.goto("/form/ids");
  await expect(page.locator("section[data-ready]")).toBeVisible();
  await checkNames(page);
  await checkHandle(page);
  await expect(page.locator("#team")).toHaveAccessibleName("Team Name");
  const country = page.locator("lu-field").filter({ has: page.locator("#country") });
  await expect(country.locator("label")).toHaveAttribute("for", "country");
  await expect(country.locator("output")).toHaveAttribute("for", "country");
  await expect(country.locator("select")).toHaveAccessibleName("Country");
  await page.getByText("Team", { exact: true }).click();
  await expect(page.locator("#team")).toBeFocused();
  await page.getByRole("button", { name: "Invite" }).click();
  const dialog = page.getByRole("dialog");
  const email = dialog.getByRole("textbox", { name: "Email" });
  await expect(email).toHaveId("invite-email");
  await dialog.getByRole("button", { name: "Cancel" }).focus();
  await dialog.locator("label").click();
  await expect(email).toBeFocused();
  expect(await axe(page)).toEqual([]);
  await email.fill("invalid");
  await expect(dialog.locator("output")).toHaveAttribute("for", "invite-email");
  await expect(dialog.locator("output")).toBeVisible();
  expect(errors).toEqual([]);
});

test("links parts delivered after the Field script initializes", async ({ page }) => {
  // Pause the parser before the first real chunk, including with native partial updates.
  const gate = Promise.withResolvers<void>();
  await page.route("**/hold-field.js", async (route) => {
    await gate.promise;
    await route.fulfill({ contentType: "text/javascript", body: "" });
  });
  await page.route("**/form/ids", async (route) => {
    const response = await route.fetch();
    const html = await response.text();
    await route.fulfill({
      response,
      body: html.replace(
        '<template for="lb',
        '<script src="/hold-field.js"></script><template for="lb',
      ),
    });
  });
  await page.goto("/form/ids", { waitUntil: "commit" });
  const country = page.locator("lu-field").filter({ hasText: "Country" });
  try {
    await expect(country.locator("#pending-country")).toHaveAccessibleName("Country");
    // WebKit fetches the async module but defers execution behind the blocking script.
    // Import the page's own module now so the fallback upgrades before we release the parser.
    await page
      .locator('script[src*="/field.script"]')
      .evaluate(async (script: HTMLScriptElement) => {
        await import(script.src);
        await customElements.whenDefined("lu-field");
      });
    await expect(country.locator("label")).toHaveAttribute("for", "pending-country");
    await expect(page.locator("#team")).not.toHaveAttribute("aria-describedby");
  } finally {
    gate.resolve();
  }
  await expect(page.locator("#team")).toHaveAccessibleDescription("Use the full team name.");
  await expect(country.locator("label")).toHaveAttribute("for", "country");
  await expect(country.locator("output")).toHaveAttribute("for", "country");
  await country.locator("label").click();
  await expect(page.locator("#country")).toBeFocused();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("keeps the names and native label focus in the server HTML", async ({ page }) => {
    await page.goto("/form/ids");
    await checkNames(page);
    await checkHandle(page);
    // The wrapped label's for names the control in the server HTML, as the page's other label.
    await expect(page.locator("#team")).toHaveAccessibleName("Team Name");
    await page.getByText("Team", { exact: true }).click();
    await expect(page.locator("#team")).toBeFocused();
    await page.getByRole("button", { name: "Invite" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Cancel" }).focus();
    await dialog.locator("label").click();
    await expect(dialog.getByRole("textbox", { name: "Email" })).toBeFocused();
  });
});

composition("a caller id in a dialog", "/form/ids", async (page, state) => {
  if (state === "updated")
    await page.getByRole("button", { name: "Use work address" }).press("Enter");
  const trigger = page.getByRole("button", { name: "Invite" });
  await trigger.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Invite a colleague" });
  const email = dialog.getByRole("textbox", {
    name: state === "updated" ? "Work email" : "Email",
    exact: true,
  });
  await expect(email).toBeFocused();
  await expect(email).toHaveId("invite-email");
  await expect(dialog.locator("label")).toHaveAttribute("for", "invite-email");
  await email.fill("ada@example.org");
  expect(await entries(dialog.locator("form"))).toEqual([["email", "ada@example.org"]]);
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
});
