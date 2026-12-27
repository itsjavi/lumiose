// Virtualized pickers (TASK-639): Combobox + VirtualList, Command + VirtualGrid (2D arrows),
// Autocomplete + VirtualList, getItemLabel, active-item pinning, ARIA counts, and WCAG 2.2 AA axe.
import { expect, test } from "@playwright/test";
import { axe, SCHEMES } from "./a11y.ts";

test.describe("virtualized pickers (TASK-639)", () => {
  test("Combobox + VirtualList preserves offscreen selected label, pins active item, and reports full aria-setsize", async ({
    page,
  }) => {
    await page.goto("/virtual-pickers");
    const input = page.getByRole("combobox", { name: "Virtualized option" });
    await expect(input).toHaveValue("Option 9500");

    await input.focus();
    await page.keyboard.press("ArrowDown");
    const list = page.locator("lu-combobox [role='listbox']").first();
    await expect(list).toBeVisible();
    await expect(list).toHaveAttribute("data-virtual", "");

    const firstOption = list.locator("[role='option']").first();
    await expect(firstOption).toHaveAttribute("aria-setsize", "10000");

    // End jumps to item 9999 and keeps it pinned so aria-activedescendant resolves.
    await page.keyboard.press("End");
    await expect
      .poll(async () => {
        const activeId = await input.getAttribute("aria-activedescendant");
        if (!activeId) return null;
        return list.locator(`[id="${activeId}"]`).getAttribute("data-index");
      })
      .toBe("9999");

    // Enter selects item-9999 and closes popup showing its label.
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("combo-value")).toContainText("selected=item-9999");
    await expect(input).toHaveValue("Option 9999");
  });

  test("Command + VirtualGrid exposes grid ARIA roles and navigates in 2D with arrow keys", async ({
    page,
  }) => {
    await page.goto("/virtual-pickers");
    const input = page.getByRole("combobox", { name: "Filter grid commands" });
    const grid = page.locator("lu-command [role='grid']");
    await expect(grid).toHaveAttribute("aria-rowcount", "50");
    await expect(grid).toHaveAttribute("aria-colcount", "4");

    await input.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("cmd-last")).toContainText("last=item-4");
  });

  test("Autocomplete + VirtualList filters 10,000 items with mode='none'", async ({ page }) => {
    await page.goto("/virtual-pickers");
    const input = page.getByRole("combobox", { name: "Virtualized search" });
    await input.focus();
    await input.fill("999");
    const list = page.locator("lu-combobox [role='listbox']").last();
    await expect(list).toBeVisible();
    await expect
      .poll(async () => {
        const size = await list.locator("[role='option']").first().getAttribute("aria-setsize");
        return Number(size ?? 0);
      })
      .toBeLessThan(100);
  });

  for (const scheme of SCHEMES) {
    test(`axe passes (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/virtual-pickers");
      expect(await axe(page)).toEqual([]);
      // Also check axe with the virtualized Combobox popup open.
      await page.getByRole("combobox", { name: "Virtualized option" }).focus();
      await page.keyboard.press("ArrowDown");
      await expect(page.locator("lu-combobox [role='listbox']").first()).toBeVisible();
      expect(await axe(page)).toEqual([]);
    });
  }
});
