// Accordion (TASK-370): native <details> items in one exclusive group (or several open), headings
// and labelled regions, Tab/Shift+Tab and Enter/Space (no arrow-key roving focus, matching APG and
// Base UI 1.6), find-in-page, the sync with a signal in an island, and WCAG 2.2 AA with the
// default theme.
import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  axe,
  clipped,
  focusRing,
  lastNavLink,
  SCHEMES,
  smallTargets,
  TEXT_SPACING,
} from "./a11y.ts";

const root = (page: Page, id: string) => page.getByTestId(id);
const trigger = (scope: Locator, name: string) =>
  scope.locator(":scope > details > summary", { hasText: name });

/** The values of the open items, by trigger text. */
const opened = (scope: Locator) =>
  scope.evaluate((element) =>
    [...element.querySelectorAll<HTMLDetailsElement>(":scope > details")]
      .filter((details) => details.open)
      .map((details) => details.querySelector("summary")!.textContent),
  );

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("one item opens at a time; several when multiple", async ({ page }) => {
    await page.goto("/accordion");
    const single = root(page, "single");
    expect(await opened(single)).toEqual(["Returns"]);
    await trigger(single, "Shipping").click();
    expect(await opened(single)).toEqual(["Shipping"]);
    await trigger(single, "Contact").click();
    expect(await opened(single)).toEqual(["Contact"]);
    const multiple = root(page, "multiple");
    expect(await opened(multiple)).toEqual(["First", "Second"]);
    await trigger(multiple, "Third").click();
    expect(await opened(multiple)).toEqual(["First", "Second", "Third"]);
    // The disabled item ignores the pointer.
    await trigger(single, "Gift cards").click({ force: true });
    expect(await opened(single)).toEqual(["Contact"]);
  });

  test("a link to content inside a closed item opens it, closing the open one", async ({
    page,
  }) => {
    await page.goto("/accordion#find-me");
    expect(await opened(root(page, "single"))).toEqual(["Contact"]);
  });
});

test("triggers hold headings; panels are regions labelled by their trigger", async ({ page }) => {
  await page.goto("/accordion");
  const single = root(page, "single");
  await expect(single.getByRole("heading", { level: 3, name: "Shipping" })).toBeAttached();
  const returns = single.getByRole("region", { name: "Returns" });
  await expect(returns).toBeVisible();
  await expect(trigger(single, "Returns")).toHaveAttribute(
    "aria-controls",
    (await returns.getAttribute("id"))!,
  );
  await expect(trigger(single, "Gift cards")).toHaveAttribute("aria-disabled", "true");
  await expect(trigger(single, "Gift cards")).toHaveAttribute("tabindex", "-1");
});

test.describe("keyboard contract (APG Accordion)", () => {
  test("Tab and Shift+Tab move between enabled triggers and open panel content; Enter and Space toggle", async ({
    page,
  }) => {
    await page.goto("/accordion");
    const single = root(page, "single");
    await trigger(single, "Shipping").focus();
    await page.keyboard.press("Tab");
    await expect(trigger(single, "Returns")).toBeFocused();
    // Tab moves into an open panel's focusable content, then skips the disabled trigger.
    await page.keyboard.press("Tab");
    await expect(single.getByRole("link", { name: "Policy" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(trigger(single, "Contact")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(single.getByRole("link", { name: "Policy" })).toBeFocused();
    await page.keyboard.press("Tab");
    // Enter and Space toggle the focused item.
    await page.keyboard.press("Enter");
    expect(await opened(single)).toEqual(["Contact"]);
    await page.keyboard.press(" ");
    expect(await opened(single)).toEqual([]);
  });

  test("arrow keys, Home, and End do not hijack focus between triggers", async ({ page }) => {
    await page.goto("/accordion");
    const single = root(page, "single");
    const shipping = trigger(single, "Shipping");
    await shipping.focus();
    for (const key of ["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft", "Home", "End"]) {
      await page.keyboard.press(key);
      await expect(shipping).toBeFocused();
    }
  });
});

test.describe("in an island", () => {
  test("bind:value keeps a signal in sync both ways", async ({ page }) => {
    await page.goto("/accordion/island");
    const state = page.getByTestId("value-state");
    const accordion = page.locator("lu-accordion").first();
    await expect(state).toHaveText("value: one");
    await page.getByTestId("open-two").click();
    await expect(state).toHaveText("value: two");
    expect(await opened(accordion)).toEqual(["Two"]);
    await trigger(accordion, "One").click();
    await expect(state).toHaveText("value: one");
    expect(await opened(accordion)).toEqual(["One"]);
    await trigger(accordion, "One").click();
    await expect(state).toHaveText("value: none");
  });

  test("an item rendered open reports no change until it changes (TASK-441 M40)", async ({
    page,
  }) => {
    await page.goto("/accordion/island");
    const reports = page.getByTestId("reports");
    await expect(async () => {
      await page.getByTestId("mount").click({ timeout: 250 });
      await expect(page.getByTestId("mounted")).toBeVisible({ timeout: 250 });
    }).toPass();
    const mounted = page.getByTestId("mounted");
    expect(await opened(mounted)).toEqual(["Rendered open"]);
    // The browser's `toggle` for a `<details>` created open comes a task later.
    await page.waitForTimeout(200);
    await expect(reports).toHaveText("reports: 0");
    await trigger(mounted, "Rendered open").click();
    await expect(reports).toHaveText("reports: 1");
  });
});

test.describe("WCAG 2.2 AA with the default theme (doc-9 section 17)", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes closed and open (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/accordion");
      expect(await axe(page)).toEqual([]);
      await trigger(root(page, "single"), "Shipping").click();
      await trigger(root(page, "multiple"), "Third").click();
      expect(await axe(page)).toEqual([]);
    });
  }

  test("focus is visible and the triggers are large enough targets (2.4.7, 2.5.8)", async ({
    page,
  }) => {
    await page.goto("/accordion");
    await lastNavLink(page).focus();
    await page.keyboard.press("Tab");
    expect(await focusRing(page)).toBe("2px solid");
    expect(await smallTargets(page.locator("main"))).toEqual([]);
  });

  test("it reflows at 320 CSS pixels and survives text spacing (1.4.10, 1.4.12)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/accordion");
    await page.addStyleTag({ content: TEXT_SPACING });
    expect(await clipped(page.locator("main"))).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
});
