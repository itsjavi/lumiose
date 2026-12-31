// The WCAG tags alone miss aria-allowed-role. Include the default best-practice rules too.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of [
  "inline-autocomplete",
  "virtual-pickers",
  "combobox",
  "autocomplete",
  "command",
]) {
  test(`axe including best practices on /${path}`, async ({ page }) => {
    await page.goto(`/${path}`);
    if (path === "inline-autocomplete") {
      await page.getByRole("textbox", { name: "Message" }).fill("Hello @");
      await expect(page.getByRole("option", { name: "Ada Lovelace" })).toBeVisible();
    } else if (path === "virtual-pickers") {
      await expect(page.locator("lu-command [role=grid] > [data-mounted]")).toBeAttached();
      await page.getByRole("combobox", { name: "Filter grid commands" }).focus();
    }
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)])).toEqual([]);
  });
}
