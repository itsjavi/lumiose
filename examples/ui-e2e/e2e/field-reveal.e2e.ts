import { expect, test } from "@playwright/test";
import { composition, entries } from "./composition.ts";

for (const [kind, value, close] of [
  ["tabs", "contact", '[role="tab"]'],
  ["accordion", "notifications", "summary"],
  ["collapsible", "true", "summary"],
  ["steps", "1", "[data-trigger]"],
] as const) {
  composition(`${kind} validates a hidden email`, "/form/reveal", async (page, state) => {
    const form = page.locator(`#${kind}`);
    const control = form.locator("input");
    const error = form.locator("lu-field output");
    const save = form.getByRole("button", { name: "Save" });
    if (state === "updated") {
      await save.press("Enter");
      await expect(form.locator(":scope > output")).toHaveText(value);
      await form.locator(close).first().press("Enter");
    }
    if (state !== "updated") {
      expect(await form.evaluate((node: HTMLFormElement) => node.checkValidity())).toBe(false);
      await expect(error).toBeHidden();
    }
    await expect(control).toBeHidden();
    await expect(control).toHaveAttribute("required", "");
    await expect(form.locator("label")).toHaveAttribute("for", (await control.getAttribute("id"))!);
    await expect(form.locator("label")).toHaveText("Email");
    expect(await entries(form)).toEqual([["email", ""]]);
    await save.press("Enter");
    await expect(page).toHaveURL(/\/form\/reveal$/);
    if (state === "server") {
      // Only a native details panel can be opened without the widget's script.
      await expect(form.locator("input:invalid")).toHaveCount(1);
      if (kind === "tabs" || kind === "steps") {
        await expect(control).toBeHidden();
        await expect(save).toBeFocused();
        if (kind === "tabs")
          await expect(form.getByRole("tab", { name: "Profile" })).toHaveAttribute(
            "aria-selected",
            "true",
          );
        return;
      }
      // Chromium leaves the details closed on invalid submission. Open it natively,
      // then Tab from the summary to the invalid field.
      if (await control.isHidden()) {
        await form.locator("summary").press("Enter");
        await page.keyboard.press("Tab");
      }
    } else {
      await expect(form.locator(":scope > output")).toHaveText(value);
      await expect(error).toBeVisible();
      await expect(error).toHaveText("Enter your email.");
      await expect(control).toHaveAttribute("aria-describedby", (await error.getAttribute("id"))!);
    }
    await expect(control).toBeFocused();
    await expect(control).toBeVisible();
    await expect(control).toHaveAccessibleName("Email");
    await control.fill("ada@example.org");
    expect(await entries(form)).toEqual([["email", "ada@example.org"]]);
  });
}

test("nested panels reveal only the first problem, including a native error on the next attempt", async ({
  page,
}) => {
  await page.goto("/form/reveal");
  await expect(page.locator("section[data-ready]")).toBeAttached();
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
