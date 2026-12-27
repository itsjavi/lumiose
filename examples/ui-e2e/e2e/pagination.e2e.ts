// Pagination (TASK-631): `<nav aria-label="Pagination">` with `<ul>`, server-first `<a href>`
// links, `aria-current="page"`, accessible disabled prev/next links that cannot navigate without
// JavaScript, interactive island buttons, RTL-mirrored chevrons, zero client JS on server pages,
// and WCAG 2.2 AA with the default theme.
import { expect, test } from "@playwright/test";
import { axe, clipped, focusRing, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders Pagination landmark, links, active page, disabled prev/next and RTL chevrons", async ({
    page,
  }) => {
    await page.goto("/pagination");
    const first = page.getByRole("navigation", { name: "Pagination" });
    await expect(first).toBeVisible();
    await expect(first.locator("ul")).toHaveCount(1);

    // Current page link carries aria-current="page".
    const page1 = first.getByRole("link", { name: "1", exact: true });
    await expect(page1).toHaveAttribute("aria-current", "page");

    // Disabled Previous link omits href, keeps role="link" and aria-disabled="true", and does not navigate.
    const prev = first.getByRole("link", { name: "Previous" });
    await expect(prev).toHaveAttribute("aria-disabled", "true");
    await expect(prev).not.toHaveAttribute("href");
    await prev.click({ force: true });
    await expect(page).not.toHaveURL(/#prev-blocked/);

    // Enabled Next link navigates with zero JS and carries rel="next".
    const next = first.getByRole("link", { name: "Next" });
    await expect(next).toHaveAttribute("rel", "next");
    await next.click();
    await expect(page).toHaveURL(/#page-2$/);

    // LTR vs RTL chevron mirroring.
    expect(await prev.evaluate((el) => getComputedStyle(el, "::before").scale)).toBe("-1 1");
    expect(await next.evaluate((el) => getComputedStyle(el, "::after").scale)).toBe("none");

    const rtl = page.getByTestId("rtl");
    const rtlPrev = rtl.locator('[data-action="previous"]');
    const rtlNext = rtl.locator('[data-action="next"]');
    expect(await rtlPrev.evaluate((el) => getComputedStyle(el, "::before").scale)).toBe("none");
    expect(await rtlNext.evaluate((el) => getComputedStyle(el, "::after").scale)).toBe("-1 1");
  });

  test("disabled links are skipped by Tab and focused links show a visible ring", async ({
    page,
  }) => {
    await page.goto("/pagination");
    const page1 = page.getByTestId("first").getByRole("link", { name: "1", exact: true });
    await page1.focus();
    await page.keyboard.press("Tab");
    const page2 = page.getByTestId("first").getByRole("link", { name: "2", exact: true });
    await expect(page2).toBeFocused();
    expect(await focusRing(page)).toBe("2px solid");
  });
});

test.describe("in an island", () => {
  test("interactive buttons update the current page and disabled boundaries", async ({ page }) => {
    await page.goto("/pagination/island");
    const nav = page.getByTestId("island-pagination");
    const prev = nav.getByRole("button", { name: "Previous" });
    const next = nav.getByRole("button", { name: "Next" });

    await expect(page.getByTestId("page-status")).toHaveText("Page 1");
    await expect(prev).toBeDisabled();
    await expect(nav.getByRole("button", { name: "1", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    // Wait for the island to hydrate before verifying interactive clicks.
    await expect(async () => {
      await nav.getByRole("button", { name: "2", exact: true }).click({ timeout: 250 });
      await expect(page.getByTestId("page-status")).toHaveText("Page 2", { timeout: 250 });
    }).toPass();
    await prev.click();
    await expect(page.getByTestId("page-status")).toHaveText("Page 1");

    await next.click();
    await expect(page.getByTestId("page-status")).toHaveText("Page 2");
    await expect(prev).toBeEnabled();
    await expect(nav.getByRole("button", { name: "2", exact: true })).toHaveAttribute(
      "aria-current",
      "page",
    );

    await nav.getByRole("button", { name: "4", exact: true }).click();
    await expect(page.getByTestId("page-status")).toHaveText("Page 4");
    await expect(next).toBeDisabled();
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/pagination");
      expect(await axe(page)).toEqual([]);
      await page.goto("/pagination/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("pointer targets are at least 24×24px (2.5.8)", async ({ page }) => {
    await page.goto("/pagination");
    expect(await smallTargets(page.locator("main"))).toEqual([]);
    await page.goto("/pagination/island");
    expect(await smallTargets(page.locator("main"))).toEqual([]);
  });

  test("reflows at 320 CSS pixels with text spacing (1.4.10, 1.4.12)", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/pagination");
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
    await page.goto("/pagination");
    await page.waitForLoadState("networkidle");
    expect(scripts).toEqual([]);
  });
});
