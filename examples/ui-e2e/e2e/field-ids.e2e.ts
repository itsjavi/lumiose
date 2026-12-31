import { expect, test, type Page } from "@playwright/test";
import { axe } from "./a11y.ts";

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

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("keeps the names and native label focus in the server HTML", async ({ page }) => {
    await page.goto("/form/ids");
    await checkNames(page);
    await expect(page.locator("#team")).toHaveAccessibleName("Team");
    await page.getByRole("button", { name: "Invite" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Cancel" }).focus();
    await dialog.locator("label").click();
    await expect(dialog.getByRole("textbox", { name: "Email" })).toBeFocused();
  });
});
