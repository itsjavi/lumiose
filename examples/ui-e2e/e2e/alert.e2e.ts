// Alert (TASK-632): semantic roles (`status`, `alert`, `note`), `aria-atomic`, monochrome variants
// differentiated by border shape/weight and icon mark, even outlines in RTL, forced colours, and WCAG 2.2 AA.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, TEXT_SPACING } from "./a11y.ts";

const lumioseWarnings = (page: Page) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("LUM")) warnings.push(message.text());
  });
  return warnings;
};

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders polite status, assertive alert, and static note roles", async ({ page }) => {
    await page.goto("/alert");
    const polite = page.getByTestId("polite");
    await expect(polite).toHaveAttribute("role", "status");
    await expect(polite).toHaveAttribute("aria-atomic", "true");
    await expect(polite).toContainText("Deployment queued");

    const assertive = page.getByTestId("assertive");
    await expect(assertive).toHaveAttribute("role", "alert");
    await expect(assertive).toHaveAttribute("aria-atomic", "true");

    const note = page.getByTestId("static");
    await expect(note).toHaveAttribute("role", "note");
    await expect(note).not.toHaveAttribute("aria-atomic");
  });

  test("differentiates default-theme variants by border shape/weight and icon mask", async ({
    page,
  }) => {
    await page.goto("/alert");
    const read = (id: string) =>
      page.getByTestId(id).evaluate((el) => {
        const s = getComputedStyle(el);
        const before = getComputedStyle(el, "::before");
        return {
          borderStyle: s.borderTopStyle,
          borderTopWidth: s.borderTopWidth,
          borderLeftWidth: s.borderLeftWidth,
          mask: before.maskImage,
        };
      });
    const info = await read("variant-info");
    const success = await read("variant-success");
    const warning = await read("variant-warning");
    const destructive = await read("variant-destructive");

    expect(info.borderStyle).toBe("solid");
    expect(info.borderLeftWidth).toBe("1px");
    expect(success.borderLeftWidth).toBe("1px");
    expect(warning.borderStyle).toBe("dashed");
    expect(warning.borderLeftWidth).toBe("1px");
    expect(destructive.borderTopWidth).toBe("2px");
    expect(destructive.borderLeftWidth).toBe("2px");
    await expect(page.getByTestId("assertive")).toHaveCSS("border-width", "1px");
    // All four variants have distinct vector marks.
    expect(new Set([info.mask, success.mask, warning.mask, destructive.mask]).size).toBe(4);
  });
});

test.describe("in an island", () => {
  test("updates live role reactively without hydration warnings", async ({ page }) => {
    const warnings = lumioseWarnings(page);
    await page.goto("/alert/island");
    const alert = page.getByTestId("live-alert");
    await expect(async () => {
      await page.getByTestId("set-assertive").click({ timeout: 250 });
      await expect(alert).toHaveAttribute("role", "alert", { timeout: 250 });
    }).toPass();
    await expect(alert).toHaveAttribute("aria-atomic", "true");
    await expect(alert).toContainText("Action required");

    await page.getByTestId("set-off").click();
    await expect(alert).toHaveAttribute("role", "note");
    await expect(alert).not.toHaveAttribute("aria-atomic");
    expect(warnings).toEqual([]);
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/alert");
      expect(await axe(page)).toEqual([]);
      await page.goto("/alert/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("reflows at 320 CSS pixels with text spacing (1.4.10, 1.4.12)", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/alert");
    await page.addStyleTag({ content: TEXT_SPACING });
    const main = page.locator("main");
    const box = (await main.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await clipped(main)).toEqual([]);
  });

  test("keeps an even outline in RTL", async ({ page }) => {
    await page.goto("/alert");
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    const widths = await page.getByTestId("variant-destructive").evaluate((el) => {
      const s = getComputedStyle(el);
      return { left: s.borderLeftWidth, right: s.borderRightWidth };
    });
    expect(widths).toEqual({ left: "2px", right: "2px" });
  });

  test("keeps masked icons visible in forced-colors mode", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/alert");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    const alert = page.getByTestId("variant-destructive");
    if (await page.evaluate(() => CSS.supports("forced-color-adjust", "none"))) {
      const adjust = await alert.evaluate(
        (el) => getComputedStyle(el, "::before").forcedColorAdjust,
      );
      expect(adjust).toBe("none");
    }
    const bg = await alert.evaluate((el) => getComputedStyle(el, "::before").backgroundColor);
    expect(bg).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("a server-rendered page loads no script", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "dev", "the dev server always loads Vite's client");
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(new URL(request.url()).pathname);
    });
    await page.goto("/alert");
    await page.waitForLoadState("networkidle");
    expect(scripts).toEqual([]);
  });
});
