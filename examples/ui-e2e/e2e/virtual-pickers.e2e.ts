// Virtualized pickers (TASK-639): Combobox + VirtualList, Command + VirtualGrid (2D arrows),
// Autocomplete + VirtualList, itemToStringLabel, active-item pinning, ARIA counts, and WCAG 2.2 AA axe.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, TEXT_SPACING } from "./a11y.ts";
import { composition, entries } from "./composition.ts";

/** Waits for VirtualPickersIsland to hydrate and mount its virtualizers before interacting. */
async function ready(page: Page) {
  await page.goto("/virtual-pickers");
  await expect(page.locator("lu-command [role=grid] > [data-mounted]")).toBeAttached();
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("the default picker windows reserve the scroll range and show the selected label", async ({
    page,
  }) => {
    await page.goto("/virtual-pickers");
    const list = page.locator("lu-combobox [role=listbox]").first();
    await expect(list.locator("[role=option]")).toHaveCount(13);
    await expect(page.getByRole("combobox", { name: "Virtualized option" })).toHaveValue(
      "Option 9500",
    );
    const grid = page.getByRole("grid", { name: "Grid commands" });
    await expect(grid.getByRole("row")).toHaveCount(13);
    expect(await grid.evaluate((el) => el.clientHeight)).toBeLessThan(400);
    expect(await grid.locator("ul").evaluate((el) => el.getBoundingClientRect().height)).toBe(1600);
  });
});

test.describe("virtualized pickers (TASK-639)", () => {
  test("Combobox + VirtualList preserves offscreen selected label, pins active item, and reports full aria-setsize", async ({
    page,
  }) => {
    await ready(page);
    const input = page.getByRole("combobox", { name: "Virtualized option" });
    await expect(input).toHaveValue("Option 9500");

    await input.focus();
    await page.keyboard.press("ArrowDown");
    const list = page.locator("lu-combobox [role='listbox']").first();
    await expect(list).toBeVisible();
    await expect(list).toHaveAttribute("data-virtual", "");

    // Opening on a pre-selected offscreen item (Option 9500) scrolls to and highlights it.
    await expect
      .poll(async () => {
        const activeId = await input.getAttribute("aria-activedescendant");
        if (!activeId) return null;
        return list.locator(`[id="${activeId}"]`).getAttribute("data-index");
      })
      .toBe("9500");
    await expect(list.locator("[role='option'][data-value='item-9500']")).toBeVisible();
    expect(await list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);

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

    // Reopening via Trigger click also scrolls directly back to the selected item (Option 9999).
    await page.locator("lu-combobox").first().locator("button[command='--toggle']").click();
    await expect(list).toBeVisible();
    await expect(list.locator("[role='option'][data-value='item-9999']")).toBeVisible();
    expect(await list.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
  });

  test("Command + VirtualGrid exposes grid ARIA roles and navigates in 2D with arrow keys", async ({
    page,
  }) => {
    await ready(page);
    const input = page.getByRole("combobox", { name: "Filter grid commands" });
    const grid = page.locator("lu-command [role='grid']");
    await expect(input).toHaveAttribute("aria-haspopup", "grid");
    await expect(input).toHaveAttribute("aria-controls", (await grid.getAttribute("id"))!);
    await expect(grid).toHaveAttribute("aria-rowcount", "50");
    await expect(grid).toHaveAttribute("aria-colcount", "4");

    await input.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("cmd-last")).toContainText("last=item-4");

    // Change the data without focusing the button. DOM focus belongs to the input.
    await page.getByText("Last 100").dispatchEvent("click");
    await expect(grid).toHaveAttribute("aria-rowcount", "25");
    await expect(input).toBeFocused();
    await input.press("End");
    await expect(input).toBeFocused();

    // Live filtering updates grid row count.
    await input.fill("99");
    await expect
      .poll(async () => Number((await grid.getAttribute("aria-rowcount")) ?? 999))
      .toBeLessThan(25);
    await expect(input).toBeFocused();
  });

  test("reflows at 320 CSS pixels with text spacing", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/virtual-pickers");
    await page.addStyleTag({ content: TEXT_SPACING });
    const main = page.locator("main");
    const box = (await main.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await clipped(main)).toEqual([]);
  });

  test("renders cleanly in RTL and keeps highlighted gridcell visible in forced-colors", async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/virtual-pickers");
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    const input = page.getByRole("combobox", { name: "Filter grid commands" });
    await input.focus();
    const cells = page.locator("lu-command [role='gridcell']");
    const bg = (loc: typeof cells) => loc.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await bg(cells.nth(0))).not.toBe(await bg(cells.nth(1)));
  });

  test("Autocomplete + VirtualList filters 10,000 items with mode='none'", async ({ page }) => {
    await ready(page);
    const input = page.getByRole("combobox", { name: "Virtualized search" });
    await input.scrollIntoViewIfNeeded();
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
      await expect(page.locator("lu-command [role=grid] > [data-mounted]")).toBeAttached();
      // Also check axe with the virtualized Combobox popup open.
      await page.getByRole("combobox", { name: "Virtualized option" }).focus();
      await page.keyboard.press("ArrowDown");
      await expect(page.locator("lu-combobox [role='listbox']").first()).toBeVisible();
      expect(await axe(page)).toEqual([]);
    });
  }
});

for (const kind of ["Combobox", "Command"]) {
  composition(`${kind} grid roles and active cell`, "/virtual-pickers", async (page, state) => {
    const form = page.getByRole("form", { name: "Grid pickers" });
    const combo = kind === "Combobox";
    const host = form.locator(combo ? "lu-combobox" : "lu-command");
    const input = host.getByRole("combobox", {
      name: combo ? "Grid option" : "Filter grid commands",
    });
    const grid = host.getByRole("grid", { includeHidden: true });
    const start = state === "updated" ? 100 : 0;
    if (state !== "server") await expect(grid.locator(":scope > [data-mounted]")).toBeAttached();
    if (state === "updated") await form.getByRole("button", { name: "Last 100" }).press("Enter");
    await expect(input).toHaveAttribute("aria-haspopup", "grid");
    await expect(input).toHaveAttribute("aria-controls", (await grid.getAttribute("id"))!);
    await expect(grid).toHaveAttribute("aria-rowcount", state === "updated" ? "25" : "50");
    await expect(grid).toHaveAttribute("aria-colcount", "4");
    const first = grid.getByRole("row", { includeHidden: true }).first();
    const cells = first.getByRole("gridcell", { includeHidden: true });
    await expect(cells).toHaveCount(4);
    await expect(cells.first()).toHaveText(`Option ${start}`);
    await input.focus();
    if (state === "server") {
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowRight");
      await expect(input).toBeFocused();
      await expect(input).not.toHaveAttribute("aria-activedescendant");
      if (combo) await expect(grid).toBeHidden();
      else await expect(grid).toHaveAccessibleName("Grid commands");
      expect(await entries(form)).toEqual([["command", "none"]]);
      return;
    }
    if (combo) await page.keyboard.press("ArrowDown");
    await expect(grid).toHaveAccessibleName(combo ? "Grid option" : "Grid commands");
    for (const [key, offset] of [
      ["ArrowRight", 1],
      ["ArrowDown", 5],
    ] as const) {
      await page.keyboard.press(key);
      const active = grid.getByRole("gridcell", { name: `Option ${start + offset}`, exact: true });
      await expect(active).toHaveAttribute("data-highlighted", "");
      await expect(active).toHaveAttribute("aria-colindex", "2");
      await expect(input).toHaveAttribute(
        "aria-activedescendant",
        (await active.getAttribute("id"))!,
      );
      await expect(input).toBeFocused();
    }
    await page.keyboard.press("Enter");
    const id = `item-${start + 5}`;
    if (combo) await expect(input).toHaveValue(`Option ${start + 5}`);
    else await expect(page.getByTestId("cmd-last")).toHaveText(`last=${id}`);
    expect(await entries(form)).toEqual([
      ["choice", combo ? id : ""],
      ["command", combo ? "none" : id],
    ]);
  });
}
