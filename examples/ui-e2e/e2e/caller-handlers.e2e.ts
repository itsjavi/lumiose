// A caller's native handler on a part runs with the part's own in a hydrated island (TASK-652):
// Input's `on:input`, Switch's and Select's `on:change`, Dialog.Popup's `on:toggle` and the
// script-enhanced `<lu-tabs>`'s `on:valuechange` each run once, before the component's callback.
import { expect, test, type Page } from "@playwright/test";

async function open(page: Page) {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("LUM")) warnings.push(message.text());
  });
  await page.goto("/caller-handlers");
  const log = page.getByTestId("log");
  const clear = () => page.getByRole("button", { name: "Clear log" }).click();
  // Hydrated once "Ping" answers.
  await expect(async () => {
    await page.getByRole("button", { name: "Ping" }).click({ timeout: 250 });
    await expect(log).toContainText("ping", { timeout: 250 });
  }).toPass();
  await clear();
  await expect(log).toHaveText("");
  return { log, clear, warnings };
}

const lines = (...entries: string[]) => entries.join("\n");

test("each caller's handler runs once, before the component's callback", async ({ page }) => {
  const { log, clear, warnings } = await open(page);

  await page.getByRole("textbox", { name: "Name" }).pressSequentially("A");
  await expect(log).toHaveText(lines("on:input", "onValueChange A"));
  await clear();

  await page.getByRole("switch", { name: "Wi-Fi" }).click();
  await expect(log).toHaveText(lines("on:change", "onCheckedChange true"));
  await clear();

  await page.getByRole("combobox", { name: "Plan" }).selectOption("pro");
  await expect(log).toHaveText(lines("on:change", "onValueChange pro"));
  await clear();

  await page.getByRole("button", { name: "Open dialog" }).click();
  await expect(page.getByRole("dialog", { name: "Hello" })).toBeVisible();
  await expect(log).toHaveText(lines("on:toggle", "onOpenChange true"));
  await page.getByRole("button", { name: "Close" }).click();
  await expect(log).toHaveText(
    lines("on:toggle", "onOpenChange true", "on:toggle", "onOpenChange false"),
  );
  await clear();

  await page.getByRole("tab", { name: "Two" }).click();
  await expect(log).toHaveText(lines("on:valuechange", "onValueChange two"));
  expect(warnings).toEqual([]);
});
