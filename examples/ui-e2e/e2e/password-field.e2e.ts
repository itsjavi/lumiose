// Password Field (TASK-633): progressive visibility toggle preserving focus and selection range,
// localized Show/Hide labels and aria-pressed, revert to type="password" on form submit, zero-JS
// plain masked input, Field invalid/disabled propagation, RTL, 320px reflow, forced colors, and
// WCAG 2.2 AA axe checks in light and dark.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders a plain masked password input with the toggle hidden", async ({ page }) => {
    await page.goto("/password-field");
    const input = page.getByLabel("Password", { exact: true });
    await expect(input).toHaveAttribute("type", "password");
    const toggle = input.locator("xpath=ancestor::lu-password-field//button");
    await expect(toggle).toBeHidden();
  });
});

test.describe("Password Field", () => {
  test("toggling preserves input focus and selection range, updates aria-pressed and labels", async ({
    page,
  }) => {
    await page.goto("/password-field");
    const input = page.getByLabel("Password", { exact: true });
    const group = input.locator("xpath=ancestor::lu-password-field");
    const toggle = group.getByRole("button", { name: "Show password" });

    await input.focus();
    await input.evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 7));
    await toggle.click();

    await expect(input).toHaveAttribute("type", "text");
    await expect(input).toBeFocused();
    const sel = await input.evaluate((el: HTMLInputElement) => [
      el.selectionStart,
      el.selectionEnd,
    ]);
    expect(sel).toEqual([2, 7]);
    const hideToggle = group.getByRole("button", { name: "Hide password" });
    await expect(hideToggle).toHaveAttribute("aria-pressed", "true");

    await hideToggle.click();
    await expect(input).toHaveAttribute("type", "password");
    await expect(input).toBeFocused();
    const selBack = await input.evaluate((el: HTMLInputElement) => [
      el.selectionStart,
      el.selectionEnd,
    ]);
    expect(selBack).toEqual([2, 7]);
    await expect(group.getByRole("button", { name: "Show password" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  test('reverts back to type="password" on form submit and respects localized labels', async ({
    page,
  }) => {
    await page.goto("/password-field");
    const localized = page.getByLabel("Contraseña", { exact: true });
    const esToggle = page.getByRole("button", { name: "Mostrar contraseña" });
    await esToggle.click();
    await expect(localized).toHaveAttribute("type", "text");
    await expect(page.getByRole("button", { name: "Ocultar contraseña" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    // Prevent navigation so we can inspect the input right when submit fires.
    const form = page.getByTestId("password-form");
    await form.evaluate((el) => el.addEventListener("submit", (e) => e.preventDefault()));
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(localized).toHaveAttribute("type", "password");
    await expect(page.getByRole("button", { name: "Mostrar contraseña" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  test("focusing the input thickens the outer frame; focusing the toggle rings only the button", async ({
    page,
  }) => {
    await page.goto("/password-field");
    const input = page.getByLabel("Password", { exact: true });
    const group = input.locator("xpath=ancestor::lu-password-field");
    const toggle = group.locator("button");

    await input.focus();
    const inputState = await group.evaluate((el) => ({
      groupOutline: getComputedStyle(el).outlineStyle,
      inputOutline: getComputedStyle(el.querySelector("input")!).outlineStyle,
    }));
    expect(inputState).toEqual({ groupOutline: "solid", inputOutline: "none" });

    await toggle.focus();
    const toggleState = await group.evaluate((el) => ({
      groupOutline: getComputedStyle(el).outlineStyle,
      buttonOutline: getComputedStyle(el.querySelector("button")!).outlineStyle,
    }));
    expect(toggleState).toEqual({ groupOutline: "none", buttonOutline: "solid" });
  });

  test("syncs bind:visible cleanly inside an island", async ({ page }) => {
    await page.goto("/password-field/island");
    const state = page.getByTestId("pw-state");
    const input = page.getByLabel("Account password");
    await expect(state).toHaveText("visible: false, length: 12");
    await expect(input).toHaveAttribute("type", "password");

    await page.getByRole("button", { name: "Show password" }).click();
    await expect(state).toHaveText("visible: true, length: 12");
    await expect(input).toHaveAttribute("type", "text");

    await page.getByRole("button", { name: "Toggle from outside" }).click();
    await expect(state).toHaveText("visible: false, length: 12");
    await expect(input).toHaveAttribute("type", "password");
  });

  test("mirrors the toggle button cleanly to the inline-end side in RTL", async ({ page }) => {
    await page.goto("/password-field");
    await rtl(page);
    const input = page.getByLabel("Password", { exact: true });
    const toggle = input
      .locator("xpath=ancestor::lu-password-field")
      .getByRole("button", { name: "Show password" });
    const inputBox = (await input.boundingBox())!;
    const toggleBox = (await toggle.boundingBox())!;
    expect(toggleBox.x).toBeLessThan(inputBox.x);
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes on the page and island (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/password-field");
      expect(await axe(page)).toEqual([]);
      await page.goto("/password-field/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("targets are at least 24px and reflows cleanly at 320px with text spacing", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/password-field");
    expect(await smallTargets(page.locator("main"))).toEqual([]);
    await page.addStyleTag({ content: TEXT_SPACING });
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(wide).toBeLessThanOrEqual(0);
    expect(await clipped(page.locator("main"))).toEqual([]);
  });

  test("keeps invalid and disabled states distinct in forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/password-field");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    const invalidOutline = await page
      .getByTestId("invalid-pw")
      .evaluate(
        (el) => `${getComputedStyle(el).outlineWidth} ${getComputedStyle(el).outlineStyle}`,
      );
    expect(invalidOutline).toBe("2px solid");
    const disabledBorder = await page
      .getByTestId("disabled-pw")
      .evaluate((el) => getComputedStyle(el).borderTopStyle);
    expect(disabledBorder).toBe("dashed");
  });
});
