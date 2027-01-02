import { expect, test } from "@playwright/test";
import { axe, SCHEMES } from "./a11y.ts";

for (const scheme of SCHEMES) {
  test(`themed patterns pass axe (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/patterns");
    expect(await axe(page)).toEqual([]);
  });
}

test("placeholders keep their outlines in forced colours and stop pulsing with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "no-preference" });
  await page.goto("/patterns");
  test.skip(
    !(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)),
    "No forced colours emulation",
  );
  const items = page.getByRole("status").locator(".lu-skeleton");
  await expect(items.first()).toHaveCSS("animation-name", "lu-skeleton-pulse");
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await expect(items).toHaveCount(3);
  for (const item of await items.all()) {
    await expect(item).toBeVisible();
    await expect(item).toHaveCSS("animation-name", "none");
    await expect(item).toHaveCSS("border-top-style", "dashed");
    await expect(item).toHaveCSS("border-top-width", "1px");
  }
  await expect(items.first()).toHaveCSS("border-radius", "50%");
  await expect(items.last()).not.toHaveCSS("border-radius", "50%");
  expect(await axe(page)).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 720 } });

  test("one named busy status hides all placeholders and only the table scrolls horizontally", async ({
    page,
  }) => {
    await page.goto("/patterns");
    const status = page.getByRole("status");
    await expect(status).toHaveCount(1);
    await expect(status).toHaveAccessibleName("Loading account");
    await expect(status).toHaveAttribute("aria-busy", "true");
    await expect(status.locator('.lu-skeleton[aria-hidden="true"]')).toHaveCount(3);
    const region = page.getByRole("region", { name: "Invoices" });
    await expect(region.getByRole("table")).toBeVisible();
    await page.getByRole("link", { name: "All @lumiose/ui fixtures" }).focus();
    await page.keyboard.press("Tab");
    await expect(region).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => region.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
});

test("Empty fits narrow RTL layouts and its action works from the keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/patterns");
  await page.evaluate(() => (document.documentElement.dir = "rtl"));
  await expect(page.getByRole("heading", { level: 2, name: "No overdue invoices" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 3, name: "No saved reports" })).toBeVisible();
  await page.getByRole("link", { name: "View invoices" }).press("Enter");
  await expect(page).toHaveURL(/#invoices$/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
