// Splitter (TASK-637): WAI-ARIA APG Window Splitter pattern, pointer/touch drag, keyboard resize,
// CollapseTrigger toggling, RTL mirroring, vertical orientation, forced-colors, reduced-motion,
// target size (>=24px), reflow, and WCAG 2.2 AA axe checks.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { axe, focusRing, lastNavLink, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const handle = (page: Page, name: string) => page.getByRole("separator", { name, exact: true });
const toggle = (page: Page, name: string) => page.getByRole("button", { name, exact: true });
const valueNow = async (locator: Locator) => Number(await locator.getAttribute("aria-valuenow"));

async function hydrated(page: Page) {
  await expect(async () => {
    await page.getByTestId("set-splitter").click({ timeout: 250 });
    await expect(page.getByTestId("splitter-state")).toContainText("sizes: 45,55", {
      timeout: 250,
    });
  }).toPass();
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders initial sizes and ARIA attributes", async ({ page }) => {
    await page.goto("/splitter");
    const sep = handle(page, "Resize sidebar");
    await expect(handle(page, "Resize Editor pane")).toHaveAttribute("aria-controls", "v-top");
    await expect(sep).toHaveAttribute("aria-orientation", "vertical");
    await expect(sep).toHaveAttribute("aria-controls", "h-sidebar");
    await expect(sep).toHaveAttribute("aria-valuenow", "32");
    await expect(toggle(page, "Toggle sidebar")).toHaveAttribute("aria-expanded", "true");
  });
});

test.describe("Splitter", () => {
  test("keyboard resize, Home/End, and Enter collapse/expand", async ({ page }) => {
    await page.goto("/splitter");
    const sep = handle(page, "Resize sidebar");
    const side = page.locator("#h-sidebar");
    const btn = toggle(page, "Toggle sidebar");

    await sep.focus();
    await page.keyboard.press("ArrowRight");
    await expect(sep).toHaveAttribute("aria-valuenow", "37");
    await page.keyboard.press("Shift+ArrowRight");
    await expect(sep).toHaveAttribute("aria-valuenow", "47");
    await page.keyboard.press("PageDown");
    await expect(sep).toHaveAttribute("aria-valuenow", "37");

    await page.keyboard.press("Enter");
    await expect(side).toHaveAttribute("data-collapsed", "");
    await expect(side).toHaveAttribute("inert", "");
    await expect(btn).toHaveAttribute("aria-expanded", "false");
    await expect(sep).toHaveAttribute("aria-valuenow", "0");

    await page.keyboard.press("Enter");
    await expect(side).not.toHaveAttribute("data-collapsed");
    await expect(btn).toHaveAttribute("aria-expanded", "true");
    await expect(sep).toHaveAttribute("aria-valuenow", "37");

    // Home collapses collapsible panel; CollapseTrigger restores it.
    await page.keyboard.press("Home");
    await expect(side).toHaveAttribute("data-collapsed", "");
    await btn.click();
    await expect(side).not.toHaveAttribute("data-collapsed");
    await expect(sep).toHaveAttribute("aria-valuenow", "37");
  });

  test("pointer drag resizes horizontal and vertical splitters", async ({ page }) => {
    await page.goto("/splitter");
    const sep = handle(page, "Resize sidebar");
    const before = await valueNow(sep);
    const box = (await sep.boundingBox())!;

    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2, { steps: 5 });
    await page.mouse.up();
    expect(await valueNow(sep)).toBeGreaterThan(before);

    const vSep = handle(page, "Resize Editor pane");
    const vBefore = await valueNow(vSep);
    const vBox = (await vSep.boundingBox())!;
    await page.mouse.move(vBox.x + vBox.width / 2, vBox.y + vBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(vBox.x + vBox.width / 2, vBox.y + vBox.height / 2 + 40, { steps: 5 });
    await page.mouse.up();
    expect(await valueNow(vSep)).toBeGreaterThan(vBefore);
  });

  test("RTL horizontal splitter mirrors arrows", async ({ page }) => {
    await page.goto("/splitter");
    const sep = handle(page, "Resize RTL panel");
    await sep.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(sep).toHaveAttribute("aria-valuenow", "40");
    await page.keyboard.press("ArrowRight");
    await expect(sep).toHaveAttribute("aria-valuenow", "35");
  });

  test("island bind:sizes and bind:collapsed stay in sync", async ({ page }) => {
    await page.goto("/splitter/island");
    await hydrated(page);
    const sep = handle(page, "Resize island sidebar");
    const state = page.getByTestId("splitter-state");

    await sep.focus();
    await page.keyboard.press("ArrowRight");
    await expect(state).toContainText("sizes: 50,50, collapsed: false");

    await toggle(page, "Toggle island sidebar").click();
    await expect(state).toContainText("sizes: 0,100, collapsed: true");

    await page.getByTestId("set-splitter").click();
    await expect(sep).toHaveAttribute("aria-valuenow", "45");
    await expect(state).toContainText("sizes: 45,55, collapsed: false");
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes on page and island (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/splitter");
      expect(await axe(page)).toEqual([]);
      await page.goto("/splitter/island");
      await hydrated(page);
      expect(await axe(page)).toEqual([]);
    });
  }

  test("focus ring is visible and targets are at least 24x24px", async ({ page }) => {
    await page.goto("/splitter");
    await lastNavLink(page).focus();
    await page.keyboard.press("Tab");
    await expect(handle(page, "Resize sidebar")).toBeFocused();
    expect(await focusRing(page)).toBe("2px solid");

    expect(await smallTargets(page.locator("main"))).toEqual([]);
    for (const sep of await page.getByRole("separator").all()) {
      const box = (await sep.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(24);
      expect(box.height).toBeGreaterThanOrEqual(24);
    }
  });

  test("reflows at 320px with text spacing", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/splitter");
    await page.addStyleTag({ content: TEXT_SPACING });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("supports forced-colors and reduced-motion", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/splitter");
    expect(await axe(page)).toEqual([]);
    const duration = await page
      .locator("#h-sidebar")
      .evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(duration).toBe("0s");
  });

  test("server-rendered page loads Splitter's script only", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "dev", "the dev server always loads Vite's client");
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(new URL(request.url()).pathname);
    });
    await page.goto("/splitter");
    await page.waitForLoadState("networkidle");
    expect(scripts).toEqual([expect.stringMatching(/\/splitter\.script-[\w-]+\.js$/)]);
    await expect(page.locator("script[data-l-islands]")).toHaveCount(0);
  });
});
