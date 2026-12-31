import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page, javaScriptEnabled }) => {
  await page.goto("/form/reveal");
  if (javaScriptEnabled !== false) await expect(page.locator("section[data-ready]")).toBeAttached();
});

for (const [kind, value] of Object.entries({
  tabs: "contact",
  accordion: "notifications",
  collapsible: "true",
  steps: "1",
})) {
  test(`${kind} reveals the first invalid field, updates its binding and links the error`, async ({
    page,
  }) => {
    const form = page.locator(`#${kind}`);
    const control = form.locator("input");
    const error = form.locator("lu-field output");
    expect(await form.evaluate((node: HTMLFormElement) => node.checkValidity())).toBe(false);
    await expect(control).toBeHidden();
    await expect(error).toBeHidden();
    await form.getByRole("button", { name: "Save" }).click();
    await expect(form.locator(":scope > output")).toHaveText(value);
    await expect(control).toBeFocused();
    await expect(control).toBeVisible();
    await expect(error).toBeVisible();
    await expect(error).toHaveText("Enter your email.");
    await expect(control).toHaveAttribute("aria-describedby", (await error.getAttribute("id"))!);
  });
}

test("nested panels reveal only the first problem, including a native error on the next attempt", async ({
  page,
}) => {
  const form = page.locator("#nested");
  const first = form.locator("input[type=email]");
  const second = form.locator("input[aria-label=Name]");
  await form.evaluate((node: HTMLFormElement) => node.requestSubmit());
  await expect(first).toBeFocused();
  await expect(second).toBeHidden();
  await first.fill("ada@example.com");
  await form.evaluate((node: HTMLFormElement) => node.reportValidity());
  await expect(second).toBeFocused();
  await expect(first).toBeHidden();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("a required control in an inactive tab still blocks submission", async ({ page }) => {
    const form = page.locator("#tabs");
    await form.getByRole("button", { name: "Save" }).click();
    await expect(form.locator("input:invalid")).toBeHidden();
    await expect(form.locator("input:invalid")).toHaveCount(1);
    await expect(form.getByRole("tab", { name: "Profile" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await expect(page).toHaveURL(/\/form\/reveal$/);
  });
});
