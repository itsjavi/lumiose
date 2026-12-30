// Color Field (TASK-645): no-JS fallback (visible native `<input type="color">`), live color
// updates (`--lu-color`, `ColorField.Value`, `bind:value`), single tab stop & focus ring on
// trigger, `Field.Label` association & invalid/disabled propagation, native form submit & reset,
// `presets` `<datalist>`, RTL, 320px reflow, forced-colors (`forced-color-adjust: none` on
// swatch), and WCAG 2.2 AA axe in light & dark.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, lastNavLink, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

/**
 * Waits for /color-field/island to hydrate: Set crimson answers. The server HTML already shows the
 * initial color, so nothing else tells. Setting a fixed color keeps repeated clicks harmless.
 */
async function hydrated(page: Page) {
  await expect(async () => {
    await page.getByRole("button", { name: "Set crimson" }).click({ timeout: 250 });
    await expect(page.getByTestId("color-state")).toHaveText("value: #dc2626, committed: #2563eb", {
      timeout: 250,
    });
  }).toPass();
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps the real <input type='color'> visible and hides the decorative swatch", async ({
    page,
  }) => {
    await page.goto("/color-field");
    const input = page.getByLabel("Accent color", { exact: true });
    await expect(input).toHaveAttribute("type", "color");
    await expect(input).toHaveValue("#2563eb");
    const opacity = await input.evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe("1");

    const swatch = page.getByTestId("accent-field").locator("[data-swatch]");
    await expect(swatch).toBeHidden();
  });
});

test.describe("Color Field", () => {
  test("updates --lu-color and ColorField.Value live, supports presets <datalist>, and submits/resets in a form", async ({
    page,
  }) => {
    await page.goto("/color-field");
    const root = page.getByTestId("accent-field");
    const input = page.getByLabel("Accent color", { exact: true });
    const output = root.locator("[data-value]");
    const swatch = root.locator("[data-swatch]");

    // Upgraded: `<input type="color">` is transparently overlaid over the trigger, swatch is visible.
    await expect(swatch).toBeVisible();
    const inputOpacity = await input.evaluate((el) => getComputedStyle(el).opacity);
    expect(inputOpacity).toBe("0");

    // Presets `<datalist>` is wired via `list`.
    const listId = await input.getAttribute("list");
    expect(listId).toBeTruthy();
    const optionCount = await page.locator(`datalist#${listId} option`).count();
    expect(optionCount).toBe(5);

    // Live color update on `input`.
    await input.fill("#16a34a");
    await expect(output).toHaveText("#16a34a");
    const cssVar = await root.evaluate((el) => el.style.getPropertyValue("--lu-color"));
    expect(cssVar).toBe("#16a34a");

    // Localized fallback label when no Field.Label or explicit aria-label is provided.
    await expect(page.getByLabel("Elegir color", { exact: true })).toHaveAttribute("type", "color");

    // Native form submission carries the chosen value.
    const form = page.getByTestId("color-form");
    const submitted = await form.evaluate((el: HTMLFormElement) => new FormData(el).get("accent"));
    expect(submitted).toBe("#16a34a");

    // Native form reset restores the input, `--lu-color`, and `ColorField.Value`.
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(input).toHaveValue("#2563eb");
    await expect(output).toHaveText("#2563eb");
    const resetVar = await root.evaluate((el) => el.style.getPropertyValue("--lu-color"));
    expect(resetVar).toBe("#2563eb");
  });

  test("keeps exactly one tab stop and draws a 2px focus ring on the trigger with zero nested rings", async ({
    page,
    browserName,
  }) => {
    // WebKit leaves a native <input type="color"> out of the Tab order (Tab goes from the nav link
    // to the next text field), so Tab never lands on it there.
    test.skip(browserName === "webkit", "WebKit's Tab skips native color inputs");
    await page.goto("/color-field");
    const root = page.getByTestId("accent-field");
    const input = page.getByLabel("Accent color", { exact: true });

    // Exactly one interactive element (no nested `<button>`).
    expect(await root.locator("button").count()).toBe(0);
    expect(await root.locator('input[type="color"]').count()).toBe(1);

    // Focus via keyboard from the nav link right before `<main>` so `:focus-visible` matches
    // regardless of initial focus (e.g. `Field` focusing an invalid control on load).
    await lastNavLink(page).focus();
    await page.keyboard.press("Tab");
    await expect(input).toBeFocused();

    const styles = await root.evaluate((el) => {
      const trigger = el.querySelector("[data-trigger]")!;
      const colorInput = el.querySelector('input[type="color"]')!;
      const triggerStyle = getComputedStyle(trigger);
      const inputStyle = getComputedStyle(colorInput);
      return {
        triggerOutline: `${triggerStyle.outlineWidth} ${triggerStyle.outlineStyle}`,
        inputOutline: inputStyle.outlineStyle,
      };
    });
    expect(styles).toEqual({
      triggerOutline: "2px solid",
      inputOutline: "none",
    });

    // Next Tab moves directly out of this ColorField to the next control (single tab stop).
    await page.keyboard.press("Tab");
    await expect(input).not.toBeFocused();
    await expect(page.getByLabel("Elegir color", { exact: true })).toBeFocused();
  });

  test("syncs bind:value, onValueCommitted, and native form reset cleanly inside an island", async ({
    page,
  }) => {
    await page.goto("/color-field/island");
    const root = page.getByTestId("island-color");
    const input = page.getByLabel("Brand color", { exact: true });
    const state = page.getByTestId("color-state");

    await expect(state).toHaveText("value: #2563eb, committed: #2563eb");
    await hydrated(page);

    await input.fill("#16a34a");
    await expect(state).toHaveText("value: #16a34a, committed: #16a34a");
    await expect(root.locator("[data-value]")).toHaveText("#16a34a");

    await page.getByRole("button", { name: "Set crimson" }).click();
    await expect(input).toHaveValue("#dc2626");
    await expect(root.locator("[data-value]")).toHaveText("#dc2626");
    const cssVar = await root.evaluate((el) => el.style.getPropertyValue("--lu-color"));
    expect(cssVar).toBe("#dc2626");

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(input).toHaveValue("#2563eb");
    await expect(root.locator("[data-value]")).toHaveText("#2563eb");
    await expect(state).toHaveText("value: #2563eb, committed: #16a34a");
  });

  test("propagates Field invalid/disabled states and mirrors cleanly in RTL", async ({ page }) => {
    await page.goto("/color-field");
    await expect(page.getByTestId("invalid-color")).toHaveAttribute("data-invalid", "");
    await expect(page.getByLabel("Invalid color")).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByTestId("disabled-color")).toHaveAttribute("data-disabled", "");
    await expect(page.getByLabel("Disabled color")).toBeDisabled();

    await rtl(page);
    const root = page.getByTestId("accent-field");
    const swatchBox = (await root.locator("[data-swatch]").boundingBox())!;
    const valueBox = (await root.locator("[data-value]").boundingBox())!;
    // In RTL, the leading Swatch sits to the right of the Value text.
    expect(swatchBox.x).toBeGreaterThan(valueBox.x);
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes on the page and island (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/color-field");
      expect(await axe(page)).toEqual([]);
      await page.goto("/color-field/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("targets are at least 24px and reflows cleanly at 320px with text spacing", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/color-field");
    expect(await smallTargets(page.locator("main"))).toEqual([]);
    await page.addStyleTag({ content: TEXT_SPACING });
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(wide).toBeLessThanOrEqual(0);
    expect(await clipped(page.locator("main"))).toEqual([]);
  });

  test("preserves actual color on [data-swatch] and distinct invalid/disabled states in forced colors", async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/color-field");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");

    // WebKit has no forced-color-adjust; it maps colours without it.
    if (await page.evaluate(() => CSS.supports("forced-color-adjust", "none"))) {
      const swatchAdjust = await page
        .getByTestId("accent-field")
        .locator("[data-swatch]")
        .evaluate((el) => getComputedStyle(el).forcedColorAdjust);
      expect(swatchAdjust).toBe("none");

      const triggerAdjust = await page
        .getByTestId("accent-field")
        .locator("[data-trigger]")
        .evaluate((el) => getComputedStyle(el).forcedColorAdjust);
      expect(triggerAdjust).toBe("auto");
    }

    const invalidOutline = await page
      .getByTestId("invalid-color")
      .locator("[data-trigger]")
      .evaluate(
        (el) => `${getComputedStyle(el).outlineWidth} ${getComputedStyle(el).outlineStyle}`,
      );
    expect(invalidOutline).toBe("2px solid");

    const disabledBorder = await page
      .getByTestId("disabled-color")
      .locator("[data-trigger]")
      .evaluate((el) => getComputedStyle(el).borderTopStyle);
    expect(disabledBorder).toBe("dashed");
  });
});
