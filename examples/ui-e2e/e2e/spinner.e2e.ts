// Spinner (TASK-632): `role="status"` with localized default label, custom label, decorative mode
// inside buttons, reduced-motion fallback, forced-colors visibility, and WCAG 2.2 AA.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, TEXT_SPACING } from "./a11y.ts";
import { chromatic } from "./pixels.ts";

const lumioseWarnings = (page: Page) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("LUM")) warnings.push(message.text());
  });
  return warnings;
};

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders status role, localized labels, and decorative button composition", async ({
    page,
  }) => {
    await page.goto("/spinner");
    const def = page.getByTestId("default");
    await expect(def).toHaveAttribute("role", "status");
    await expect(def).toHaveText("Loading");

    const custom = page.getByTestId("custom");
    await expect(custom).toHaveAttribute("role", "status");
    await expect(custom).toHaveText("Loading workspace");

    const localized = page.getByTestId("localized");
    await expect(localized).toHaveAttribute("role", "status");
    await expect(localized).toHaveText("Cargando");

    // Decorative spinner inside a button with visible text does not double-announce.
    const decorative = page.getByTestId("decorative");
    await expect(decorative).toHaveAttribute("aria-hidden", "true");
    await expect(decorative).not.toHaveAttribute("role");
    await expect(page.getByRole("button", { name: "Saving…" })).toBeDisabled();

    // Icon-only loading button gets its accessible name from `aria-label` with a decorative Spinner.
    const iconOnly = page.getByRole("button", { name: "Submitting form" });
    await expect(iconOnly).toBeDisabled();
    await expect(iconOnly.locator("[data-spinner]")).toHaveAttribute("aria-hidden", "true");
  });

  test("visually hides the accessible label without adding overflow", async ({ page }) => {
    await page.goto("/spinner");
    const box = await page
      .getByTestId("default")
      .locator("[data-label]")
      .evaluate((el) => el.getBoundingClientRect());
    expect(box.width).toBeLessThanOrEqual(1);
    expect(box.height).toBeLessThanOrEqual(1);
  });
});

test.describe("in an island", () => {
  test("toggles loading state cleanly with zero hydration warnings", async ({ page }) => {
    const warnings = lumioseWarnings(page);
    await page.goto("/spinner/island");
    const button = page.getByTestId("toggle-busy");
    await expect(async () => {
      await button.click({ timeout: 250 });
      await expect(button).toHaveAttribute("aria-busy", "true", { timeout: 250 });
    }).toPass();
    await expect(page.getByTestId("button-spinner")).toBeVisible();
    await expect(page.getByRole("status")).toHaveText("Saving your changes");
    await button.click();
    await expect(button).not.toHaveAttribute("aria-busy");
    expect(warnings).toEqual([]);
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/spinner");
      expect(await axe(page)).toEqual([]);
      await page.goto("/spinner/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("stops spinning and switches to static dotted/solid ring under reduced motion (2.3.3)", async ({
    page,
  }) => {
    const spinner = page.getByTestId("custom");
    const inspect = () =>
      spinner.evaluate((el) => {
        const s = getComputedStyle(el, "::before");
        return {
          animationName: s.animationName,
          borderTopStyle: s.borderTopStyle,
          borderBottomStyle: s.borderBottomStyle,
        };
      });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/spinner");
    expect((await inspect()).animationName).toBe("lu-spin");

    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await inspect()).toEqual({
      animationName: "none",
      borderTopStyle: "solid",
      borderBottomStyle: "dotted",
    });
  });

  test("stays visible with Highlight system colour in forced-colors mode", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/spinner");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    const spinner = page.getByTestId("localized");
    if (await page.evaluate(() => CSS.supports("forced-color-adjust", "none"))) {
      const adjust = await spinner.evaluate(
        (el) => getComputedStyle(el, "::before").forcedColorAdjust,
      );
      expect(adjust).toBe("none");
    }
    // Highlight paints a chromatic arc in forced colours.
    expect(chromatic(await spinner.screenshot())).toBeGreaterThan(5);
  });

  test("reflows at 320 CSS pixels with text spacing (1.4.10, 1.4.12)", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/spinner");
    await page.addStyleTag({ content: TEXT_SPACING });
    const main = page.locator("main");
    const box = (await main.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await clipped(main)).toEqual([]);
  });

  test("a server-rendered page loads no script", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "dev", "the dev server always loads Vite's client");
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(new URL(request.url()).pathname);
    });
    await page.goto("/spinner");
    await page.waitForLoadState("networkidle");
    // This fixture also renders Button and Field, each with its own small script; Spinner has none.
    expect(scripts.filter((path) => !/\/(?:button|field)\.script-/.test(path))).toEqual([]);
  });
});
