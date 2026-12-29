// Progress and Meter (TASK-373): native `<progress>` and `<meter>`, labelled, with the value as text
// and as `aria-valuetext`, an indeterminate progress, the sync with a signal in an island, and
// WCAG 2.2 AA with the default theme (doc-9 sections 1 and 17).
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, TEXT_SPACING } from "./a11y.ts";

/** Puts the whole page right to left. */
const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

/** Lumiose's console warnings (LUM codes), such as a hydration that fell back to rendering. */
const lumioseWarnings = (page: Page) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("LUM")) warnings.push(message.text());
  });
  return warnings;
};

/**
 * Waits for /progress/island to hydrate, then advances it to 50%. The probe is "Restart", which a
 * retry may click again: a retried "Advance", answered late, would overshoot to 100% (TASK-464).
 */
async function hydrated(page: Page) {
  const bar = page.getByRole("progressbar", { name: "Task" });
  await expect(async () => {
    await page.getByTestId("restart").click({ timeout: 250 });
    await expect(bar).not.toHaveAttribute("aria-valuetext", { timeout: 250 });
  }).toPass();
  // From indeterminate (none done), two steps of 25.
  await page.getByTestId("advance").click();
  await expect(bar).toHaveAttribute("aria-valuetext", "25%");
  await page.getByTestId("advance").click();
  await expect(bar).toHaveAttribute("aria-valuetext", "50%");
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("progress bars and meters are labelled, with their values and text", async ({ page }) => {
    await page.goto("/progress");
    const uploading = page.getByRole("progressbar", { name: "Uploading" });
    await expect(uploading).toHaveAttribute("value", "30");
    await expect(uploading).toHaveAttribute("aria-valuetext", "30%");
    await expect(page.getByText("30%", { exact: true })).toBeVisible();
    const downloading = page.getByRole("progressbar", { name: "Downloading" });
    await expect(downloading).toHaveAttribute("aria-valuetext", "150 MB of 300 MB");
    expect(await downloading.evaluate((el: HTMLProgressElement) => el.position)).toBe(0.25);
    const loading = page.getByRole("progressbar", { name: "Loading", exact: true });
    expect(await loading.evaluate((el) => el.matches(":indeterminate"))).toBe(true);
    await expect(loading).not.toHaveAttribute("aria-valuetext");

    const syncing = page.getByRole("progressbar", { name: "Syncing" });
    await expect(syncing).toHaveAttribute("value", "64");
    await expect(syncing).toHaveAttribute("aria-valuetext", "64%");
    const syncingCircle = page.locator("[data-circle]").filter({ has: syncing });
    expect(
      await syncingCircle
        .locator("[data-circle-range]")
        .evaluate((el) => el.namespaceURI === "http://www.w3.org/2000/svg"),
    ).toBe(true);
    const syncingValue = syncingCircle.locator("> span");
    await expect(syncingValue).toHaveText("64%");
    await expect(syncingValue).toHaveAttribute("aria-hidden", "true");
    const syncingBox = (await syncingCircle.boundingBox())!;
    expect(Math.round(syncingBox.width)).toBe(64);
    expect(Math.round(syncingBox.height)).toBe(64);
    const syncingStyle = await syncingCircle.locator("[data-circle-range]").evaluate((el) => {
      const style = getComputedStyle(el);
      return {
        cx: style.cx,
        cy: style.cy,
        r: style.r,
        strokeWidth: style.strokeWidth,
        strokeDashoffset: Number.parseFloat(style.strokeDashoffset),
        strokeOpacity: style.strokeOpacity,
      };
    });
    expect(syncingStyle).toEqual({
      cx: "32px",
      cy: "32px",
      r: "30px",
      strokeWidth: "4px",
      strokeDashoffset: 36,
      strokeOpacity: "1",
    });

    const backup = page.getByRole("progressbar", { name: "Backup" });
    await expect(backup).toHaveAttribute("aria-valuetext", "150 MB of 300 MB");
    expect(await backup.evaluate((el: HTMLProgressElement) => el.position)).toBe(0.25);

    const queued = page.getByRole("progressbar", { name: "Queued" });
    await expect(queued).toHaveAttribute("value", "0");
    const queuedRange = page
      .locator("[data-circle]")
      .filter({ has: queued })
      .locator("[data-circle-range]");
    await expect(queuedRange).toHaveAttribute("data-empty", "");
    expect(await queuedRange.evaluate((el) => getComputedStyle(el).strokeOpacity)).toBe("0");

    const preparing = page.getByRole("progressbar", { name: "Preparing", exact: true });
    expect(await preparing.evaluate((el) => el.matches(":indeterminate"))).toBe(true);
    await expect(preparing).not.toHaveAttribute("aria-valuetext");

    const storage = page.getByRole("meter", { name: "Storage used" });
    await expect(storage).toHaveAttribute("aria-valuetext", "72%");
    await expect(page.getByRole("meter", { name: "Rating" })).toHaveAttribute(
      "aria-valuetext",
      "4 of 5 stars",
    );
    await expect(page.getByText("4 / 5")).toBeVisible();
  });
});

test.describe("in an island", () => {
  test("the value follows a signal; null makes the progress indeterminate", async ({ page }) => {
    const warnings = lumioseWarnings(page);
    await page.goto("/progress/island");
    await hydrated(page);
    const bar = page.getByRole("progressbar", { name: "Task" });
    const ring = page.getByRole("progressbar", { name: "Ring" });
    const ringCircle = page.locator("[data-circle]").filter({ has: ring });
    const meter = page.getByRole("meter", { name: "Done" });
    await expect(ring).toHaveAttribute("aria-valuetext", "50%");
    await expect(ringCircle.locator("> span")).toHaveText("50%");
    await expect(ringCircle.locator("> span")).toHaveAttribute("aria-hidden", "true");
    await expect(meter).toHaveAttribute("aria-valuetext", "50%");
    await page.getByTestId("restart").click();
    expect(await bar.evaluate((el) => el.matches(":indeterminate"))).toBe(true);
    expect(await ring.evaluate((el) => el.matches(":indeterminate"))).toBe(true);
    await expect(ringCircle).toHaveAttribute("data-indeterminate", "");
    await expect(bar).not.toHaveAttribute("aria-valuetext");
    await expect(ring).not.toHaveAttribute("aria-valuetext");
    await expect(meter).toHaveAttribute("aria-valuetext", "0%");
    await page.getByTestId("advance").click();
    await expect(bar).toHaveAttribute("aria-valuetext", "25%");
    await expect(bar).toHaveAttribute("value", "25");
    await expect(ring).toHaveAttribute("aria-valuetext", "25%");
    await expect(ring).toHaveAttribute("value", "25");
    await expect(ringCircle).not.toHaveAttribute("data-indeterminate");
    await expect(ringCircle.locator("> span")).toHaveText("25%");
    expect(warnings).toEqual([]);
  });
});

test.describe("WCAG 2.2 AA with the default theme (doc-9 section 17)", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes on the page and the island (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/progress");
      expect(await axe(page)).toEqual([]);
      await page.goto("/progress/island");
      await hydrated(page);
      expect(await axe(page)).toEqual([]);
    });
  }

  test("the indeterminate bar and ring stand still when motion is reduced (2.3.3)", async ({
    page,
  }) => {
    const loading = page.getByRole("progressbar", { name: "Loading", exact: true });
    const preparingRange = page
      .locator("[data-circle]")
      .filter({ has: page.getByRole("progressbar", { name: "Preparing", exact: true }) })
      .locator("[data-circle-range]");
    const animation = (locator: ReturnType<Page["locator"]>) =>
      locator.evaluate((el) => getComputedStyle(el).animationName);
    // The fixture reduces motion everywhere; this test lets it move first.
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/progress");
    expect(await animation(loading)).toBe("lu-progress-slide");
    expect(await animation(preparingRange)).toBe("lu-progress-circle-spin");
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await animation(loading)).toBe("none");
    expect(await animation(preparingRange)).toBe("none");
  });

  test("circular ring keeps distinct track and range strokes in forced colors", async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/progress");
    const syncingCircle = page
      .locator("[data-circle]")
      .filter({ has: page.getByRole("progressbar", { name: "Syncing" }) });
    const [trackStroke, rangeStroke] = await syncingCircle.evaluate((circle) => [
      getComputedStyle(circle.querySelector("[data-circle-track]")!).stroke,
      getComputedStyle(circle.querySelector("[data-circle-range]")!).stroke,
    ]);
    expect(trackStroke).not.toBe("none");
    expect(rangeStroke).not.toBe("none");
    expect(rangeStroke).not.toBe(trackStroke);
  });

  test("the page reflows at 320 CSS pixels with text spacing (1.4.10, 1.4.12)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/progress");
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
    await page.goto("/progress");
    await page.waitForLoadState("networkidle");
    expect(scripts).toEqual([]);
  });
});

test.describe("right to left (TASK-385)", () => {
  test("the bar fills from the right, and the indeterminate segment slides leftward", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/progress");
    await rtl(page);
    const loading = page.getByRole("progressbar", { name: "Loading", exact: true });
    expect(await loading.evaluate((el) => getComputedStyle(el).animationDirection)).toBe("reverse");
    expect(
      await page
        .getByRole("progressbar", { name: "Uploading" })
        .evaluate((el) => getComputedStyle(el).direction),
    ).toBe("rtl");
    const syncingSvg = page
      .locator("[data-circle]")
      .filter({ has: page.getByRole("progressbar", { name: "Syncing" }) })
      .locator("svg")
      .first();
    expect(await syncingSvg.evaluate((el) => getComputedStyle(el).scale)).toBe("-1 1");
  });
});
