// Breadcrumb (TASK-631): `<nav aria-label="Breadcrumb">` with `<ol>`, `aria-current="page"`,
// `aria-hidden` separators using RTL-mirrored theme icons, custom separators, ellipsis, zero
// client JS, and WCAG 2.2 AA with the default theme.
import { expect, test } from "@playwright/test";
import { axe, clipped, focusRing, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders Breadcrumb landmark, ordered list, links, hidden separators and current page", async ({
    page,
  }) => {
    await page.goto("/breadcrumb");
    const nav = page.getByRole("navigation", { name: "Breadcrumb" });
    await expect(nav).toBeVisible();
    await expect(nav.locator("ol")).toHaveCount(1);
    await expect(nav.getByRole("link", { name: "Home" })).toHaveAttribute("href", "#home");
    await expect(nav.getByRole("link", { name: "Components" })).toHaveAttribute(
      "href",
      "#components",
    );
    await expect(nav.locator('[aria-current="page"]')).toHaveText("Breadcrumb");

    // Separators are hidden from AT and mirrored in RTL.
    const ltrSep = nav.locator('li[aria-hidden="true"]').first();
    await expect(ltrSep).toHaveAttribute("role", "presentation");
    const ltrScale = await ltrSep.evaluate((el) => getComputedStyle(el, "::before").scale);
    expect(ltrScale).toBe("none");

    const rtlNav = page.getByTestId("rtl");
    const rtlSep = rtlNav.locator('li[aria-hidden="true"]').first();
    const rtlScale = await rtlSep.evaluate((el) => getComputedStyle(el, "::before").scale);
    expect(rtlScale).toBe("-1 1");

    // Custom separator replaces the default chevron.
    const customSep = page.getByTestId("custom").locator('li[aria-hidden="true"]').first();
    await expect(customSep).toHaveText("/");
    expect(await customSep.evaluate((el) => getComputedStyle(el, "::before").content)).toBe("none");
  });

  test("keyboard focus moves across links and shows a visible ring", async ({ page }) => {
    await page.goto("/breadcrumb");
    const home = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", {
      name: "Home",
    });
    await home.focus();
    await page.keyboard.press("Tab");
    const components = page.getByRole("navigation", { name: "Breadcrumb" }).getByRole("link", {
      name: "Components",
    });
    await expect(components).toBeFocused();
    expect(await focusRing(page)).toBe("2px solid");
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/breadcrumb");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("pointer targets are at least 24×24px (2.5.8)", async ({ page }) => {
    await page.goto("/breadcrumb");
    expect(await smallTargets(page.locator("main"))).toEqual([]);
  });

  test("reflows at 320 CSS pixels with text spacing (1.4.10, 1.4.12)", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/breadcrumb");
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
    await page.goto("/breadcrumb");
    await page.waitForLoadState("networkidle");
    expect(scripts).toEqual([]);
  });
});
