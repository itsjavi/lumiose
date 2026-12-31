// Angle Slider (TASK-647): no-JS render (the dial at its value, the number input as its editor,
// decision-107), single-pointer click & drag across all four quadrants, keyboard arrows / PageUp /
// PageDown / Shift+Arrow / Home / End with modulo-360 wrap-around, live marker `data-state`, Label
// click focusing Thumb, `bind:value` + `onValueCommitted` island sync, native form submit & reset,
// Field invalid/disabled/readOnly and `<fieldset disabled>`, RTL logical layout, 320px reflow +
// >=24px targets + text spacing, forced-colors, and WCAG 2.2 AA axe in light & dark.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { axe, clipped, lastNavLink, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const lumioseWarnings = (page: Page) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("LUM")) warnings.push(message.text());
  });
  return warnings;
};

/**
 * The whole pixel on `control`'s dial nearest `angleDeg` (0° = 12 o'clock, increasing clockwise)
 * at radius `r`, and the whole degree the dial reads there. Firefox and WebKit deliver whole-pixel
 * pointer coordinates, and on the 80px dial a pixel spans about 2°, so a centre between pixels
 * cannot be hit at exactly 90° there.
 */
async function dialPoint(control: Locator, angleDeg: number, radiusFraction = 0.38) {
  const box = (await control.boundingBox())!;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  const r = Math.min(box.width, box.height) * radiusFraction;
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  const x = Math.round(cx + Math.cos(rad) * r);
  const y = Math.round(cy + Math.sin(rad) * r);
  const degrees = Math.round((Math.atan2(y - cy, x - cx) * 180) / Math.PI + 90);
  return { x, y, angle: ((degrees % 360) + 360) % 360 };
}

/** The markers' `data-state` for a value of `angle`. */
const markerStates = (angle: number) =>
  [0, 45, 90, 135, 180, 225, 270, 315].map((marker) => [
    String(marker),
    marker < angle ? "under-value" : marker === angle ? "at-value" : "over-value",
  ]);

async function hydrated(page: Page) {
  await expect(async () => {
    await page.getByTestId("set-angle").click({ timeout: 250 });
    await expect(page.getByTestId("angle-state")).toContainText("value: 270", { timeout: 250 });
  }).toPass();
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("draws the dial at its value, edits through the number input, and submits in a form", async ({
    page,
  }) => {
    await page.goto("/angle-slider");
    const dial = page.getByTestId("rotation-dial");
    // The dial as upgraded (decision-107), but its thumb, which needs the script, is no control:
    // the labelled number input is the one control, without a duplicate name.
    await expect(dial.locator("[data-control]")).toBeVisible();
    await expect(dial).toHaveCSS("--lu-angle", "45deg");
    await expect(dial.locator('[data-marker][data-state="at-value"]')).toHaveCount(1);
    await expect(dial.locator("[data-thumb]")).toHaveCSS("visibility", "hidden");
    await expect(page.getByRole("slider")).toHaveCount(0);

    const input = page.getByRole("spinbutton", { name: "Rotation", exact: true });
    await expect(input).toBeVisible();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(input).toBeFocused();
    await expect(input).toHaveAttribute("type", "number");
    await expect(input).toHaveValue("45");

    const bearing = page.getByRole("spinbutton", { name: "Bearing" });
    await expect(bearing).toHaveAttribute("max", "352");
    await expect(bearing).toHaveValue("0");
    // Firefox disables the page context that toHaveJSProperty and evaluate need when JavaScript is
    // off, so validity is read through :valid and :invalid.
    await expect(bearing.and(page.locator("input:valid"))).toHaveCount(1);
    await bearing.fill("351");
    await expect(bearing.and(page.locator("input:invalid"))).toHaveCount(1);
    await bearing.fill("0");
    await input.fill("135");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page).toHaveURL(/rotation=135/);
    await expect(page).toHaveURL(/bearing=0/);
  });
});

test.describe("Angle Slider", () => {
  test("the focused editor keeps partial digits and takes over the slider name", async ({
    page,
  }) => {
    await page.goto("/angle-slider");
    const dial = page.getByTestId("bearing-dial");
    const thumb = dial.getByRole("slider", { name: "Bearing", exact: true });
    const input = dial.getByRole("spinbutton", { name: "Bearing", exact: true });
    await expect(thumb).toHaveCount(1);
    await expect(input).toHaveCount(0);
    await dial.locator("input").click();
    await expect(input).toBeFocused();
    await expect(thumb).toHaveCount(0);
    await input.selectText();
    await input.pressSequentially("352");
    await expect(input).toHaveValue("352");
    await expect(dial).toHaveCSS("--lu-angle", "352deg");
    await input.press("Tab");
    await expect(input).toHaveCount(0);
    await expect(thumb).toHaveAttribute("aria-valuenow", "352");
    const values = await page
      .getByTestId("angle-form")
      .evaluate((form: HTMLFormElement) => new FormData(form).getAll("bearing"));
    expect(values).toEqual(["352"]);
  });

  test("an 11-degree dial upgrades and resets to the valid server value", async ({ page }) => {
    await page.goto("/angle-slider");
    const dial = page.getByTestId("bearing-dial");
    const input = dial.locator("input");
    const thumb = dial.getByRole("slider", { name: "Bearing" });
    await expect(input).toHaveAttribute("value", "0");
    await expect(input).toHaveValue("0");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0");
    await expect(thumb).toHaveAttribute("aria-valuemax", "352");
    await thumb.press("ArrowLeft");
    await expect(input).toHaveValue("352");
    await thumb.press("ArrowRight");
    await expect(input).toHaveValue("0");
    await thumb.press("End");
    await expect(input).toHaveValue("352");
    await expect(input).toHaveJSProperty("validationMessage", "");
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(input).toHaveValue("0");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0");
  });

  test("single-pointer clicks and drags across all quadrants update value, --lu-angle, markers, and output", async ({
    page,
  }) => {
    await page.goto("/angle-slider");
    const dial = page.getByTestId("rotation-dial");
    const control = dial.locator("[data-control]");
    const thumb = dial.getByRole("slider", { name: "Rotation", exact: true });
    const output = dial.locator("output[data-value]");
    const input = dial.locator("input[data-input]");

    await expect(control).toBeVisible();
    // The input stays the visible readout (decision-107); the thumb is the control for keyboards
    // and assistive technology, so the input leaves both.
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute("aria-hidden", "true");
    await expect(input).toHaveAttribute("tabindex", "-1");
    await expect(thumb).toHaveAttribute("aria-valuenow", "45");
    await expect(thumb).toHaveAttribute("aria-valuetext", "45°");
    await expect(output).toHaveText("45°");

    // Touch-action: none is applied ONLY on [data-control].
    const touchActions = await dial.evaluate((el) => ({
      root: getComputedStyle(el).touchAction,
      control: getComputedStyle(el.querySelector("[data-control]")!).touchAction,
    }));
    expect(touchActions.control).toBe("none");
    expect(touchActions.root).not.toBe("none");

    // Single-pointer click at 3 o'clock (90°).
    const p90 = await dialPoint(control, 90);
    await page.mouse.click(p90.x, p90.y);
    await expect(thumb).toBeFocused();
    await expect(thumb).toHaveAttribute("aria-valuenow", String(p90.angle));
    await expect(output).toHaveText(`${p90.angle}°`);
    await expect(dial).toHaveAttribute("style", new RegExp(`--lu-angle:\\s*${p90.angle}deg`));

    // Verify marker data-state updated live for 90°.
    const markerStatesAt90 = await dial
      .locator("[data-marker]")
      .evaluateAll((els) =>
        els.map((el) => [el.getAttribute("data-value"), el.getAttribute("data-state")]),
      );
    expect(markerStatesAt90).toEqual(markerStates(p90.angle));

    // Drag from 6 o'clock (180°) through 9 o'clock (270°) to 12 o'clock (0°).
    const p180 = await dialPoint(control, 180);
    const p270 = await dialPoint(control, 270);
    const p0 = await dialPoint(control, 0);
    await page.mouse.move(p180.x, p180.y);
    await page.mouse.down();
    await expect(dial).toHaveAttribute("data-dragging", "");
    await expect(thumb).toHaveAttribute("aria-valuenow", String(p180.angle));

    await page.mouse.move(p270.x, p270.y, { steps: 4 });
    await expect(thumb).toHaveAttribute("aria-valuenow", String(p270.angle));

    await page.mouse.move(p0.x, p0.y, { steps: 4 });
    await page.mouse.up();
    await expect(dial).not.toHaveAttribute("data-dragging", "");
    await expect(thumb).toHaveAttribute("aria-valuenow", String(p0.angle));
    await expect(output).toHaveText(`${p0.angle}°`);

    // Secondary mouse button does not change value.
    const p135 = await dialPoint(control, 135);
    await page.mouse.click(p135.x, p135.y, { button: "right" });
    await expect(thumb).toHaveAttribute("aria-valuenow", String(p0.angle));
  });

  test("keyboard arrows, PageUp/PageDown, Shift+Arrow, Home, End, and wrap-around", async ({
    page,
  }) => {
    await page.goto("/angle-slider");
    const dial = page.getByTestId("rotation-dial");
    const thumb = dial.getByRole("slider", { name: "Rotation", exact: true });

    await lastNavLink(page).focus();
    await page.keyboard.press("Tab");
    await expect(thumb).toBeFocused();

    await page.keyboard.press("Home");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0");
    // Wrap 0 -> 359
    await page.keyboard.press("ArrowLeft");
    await expect(thumb).toHaveAttribute("aria-valuenow", "359");
    // Wrap 359 -> 0
    await page.keyboard.press("ArrowRight");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0");
    await page.keyboard.press("ArrowDown");
    await expect(thumb).toHaveAttribute("aria-valuenow", "359");
    await page.keyboard.press("ArrowUp");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0");

    // Large steps: PageUp, Shift+ArrowRight, Shift+ArrowUp, PageDown, Shift+ArrowLeft, Shift+ArrowDown
    await page.keyboard.press("PageUp");
    await expect(thumb).toHaveAttribute("aria-valuenow", "15");
    await page.keyboard.press("Shift+ArrowRight");
    await expect(thumb).toHaveAttribute("aria-valuenow", "30");
    await page.keyboard.press("Shift+ArrowUp");
    await expect(thumb).toHaveAttribute("aria-valuenow", "45");
    await page.keyboard.press("Shift+ArrowDown");
    await expect(thumb).toHaveAttribute("aria-valuenow", "30");
    await page.keyboard.press("Shift+ArrowLeft");
    await expect(thumb).toHaveAttribute("aria-valuenow", "15");
    await page.keyboard.press("PageDown");
    await expect(thumb).toHaveAttribute("aria-valuenow", "0");
    await page.keyboard.press("PageDown");
    await expect(thumb).toHaveAttribute("aria-valuenow", "345");
    await page.keyboard.press("End");
    await expect(thumb).toHaveAttribute("aria-valuenow", "359");

    // Stepped dial (step=15): End goes to 345.
    const steppedThumb = page.getByRole("slider", { name: "Stepped angle", exact: true });
    await steppedThumb.focus();
    await page.keyboard.press("End");
    await expect(steppedThumb).toHaveAttribute("aria-valuenow", "345");
  });

  test("clicking AngleSlider.Label or Field.Label focuses Thumb", async ({ page }) => {
    await page.goto("/angle-slider");
    const rotationThumb = page.getByRole("slider", { name: "Rotation", exact: true });
    await page.getByTestId("rotation-dial").locator("label").click();
    await expect(rotationThumb).toBeFocused();

    const invalidThumb = page.getByRole("slider", { name: "Invalid angle", exact: true });
    await page.locator("label", { hasText: "Invalid angle" }).click();
    await expect(invalidThumb).toBeFocused();
  });

  test("submits updated angle in FormData and restores default on Reset", async ({ page }) => {
    await page.goto("/angle-slider");
    const dial = page.getByTestId("rotation-dial");
    const thumb = dial.getByRole("slider", { name: "Rotation", exact: true });
    await thumb.focus();
    await page.keyboard.press("PageUp");
    await expect(thumb).toHaveAttribute("aria-valuenow", "60");

    const submitted = await page
      .getByTestId("angle-form")
      .evaluate((form: HTMLFormElement) => new FormData(form).get("rotation"));
    expect(submitted).toBe("60");

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(thumb).toHaveAttribute("aria-valuenow", "45");
    await expect(dial.locator("output[data-value]")).toHaveText("45°");
    await expect(dial).toHaveAttribute("style", /--lu-angle:\s*45deg/);
  });

  test("handles Field invalid, readOnly, disabled, fieldset disabled, and RTL layout", async ({
    page,
  }) => {
    await page.goto("/angle-slider");

    // Field invalid
    const invalidDial = page.getByTestId("invalid-dial");
    // Field focuses the first server error. The editor owns the name until focus leaves.
    const editor = invalidDial.getByRole("spinbutton", { name: "Invalid angle" });
    await expect(editor).toBeFocused();
    await expect(editor).toHaveAttribute("aria-invalid", "true");
    await expect(editor).toHaveAttribute("aria-describedby", /-description.*-error/);
    await editor.press("Tab");
    const invalidThumb = invalidDial.getByRole("slider", { name: "Invalid angle" });
    await expect(invalidDial).toHaveAttribute("data-invalid", "");
    await expect(invalidThumb).toHaveAttribute("aria-invalid", "true");
    await expect(invalidThumb).toHaveAttribute("aria-describedby", /-description.*-error/);

    // Read-only: focusable, ignores keyboard and pointer changes.
    const readonlyDial = page.getByTestId("readonly-dial");
    const readonlyThumb = readonlyDial.getByRole("slider");
    await expect(readonlyDial).toHaveAttribute("data-readonly", "");
    await expect(readonlyThumb).toHaveAttribute("aria-readonly", "true");
    await expect(readonlyThumb).toHaveAttribute("tabindex", "0");
    await readonlyThumb.focus();
    await page.keyboard.press("ArrowRight");
    await expect(readonlyThumb).toHaveAttribute("aria-valuenow", "180");
    const p90 = await dialPoint(readonlyDial.locator("[data-control]"), 90);
    await page.mouse.click(p90.x, p90.y);
    await expect(readonlyThumb).toHaveAttribute("aria-valuenow", "180");

    // Field disabled
    const disabledDial = page.getByTestId("disabled-dial");
    const disabledThumb = disabledDial.getByRole("slider");
    await expect(disabledDial).toHaveAttribute("data-disabled", "");
    await expect(disabledThumb).toHaveAttribute("aria-disabled", "true");
    await expect(disabledThumb).toHaveAttribute("tabindex", "-1");

    // Ancestor <fieldset disabled>
    const fieldsetDial = page.getByTestId("fieldset-dial");
    const fieldsetThumb = fieldsetDial.getByRole("slider");
    await expect(fieldsetDial).toHaveAttribute("data-disabled", "");
    await expect(fieldsetThumb).toHaveAttribute("aria-disabled", "true");
    await expect(fieldsetThumb).toHaveAttribute("tabindex", "-1");

    // RTL logical layout: label sits on the right (inline-start) of the readout input.
    const rtlDial = page.getByTestId("rtl-dial");
    const labelBox = (await rtlDial.locator("label").boundingBox())!;
    const valueBox = (await rtlDial.locator("input[data-input]").boundingBox())!;
    expect(labelBox.x).toBeGreaterThan(valueBox.x);
  });
});

test.describe("in an island", () => {
  test("bind:value, onValueCommitted, and native form reset stay in sync", async ({ page }) => {
    const warnings = lumioseWarnings(page);
    await page.goto("/angle-slider/island");
    await hydrated(page);

    const dial = page.getByTestId("island-dial");
    const thumb = dial.getByRole("slider", { name: "Island rotation", exact: true });
    const state = page.getByTestId("angle-state");

    await expect(state).toHaveText("value: 270, committed: 45, commits: 0");
    await expect(thumb).toHaveAttribute("aria-valuenow", "270");
    await expect(dial.locator("output[data-value]")).toHaveText("270°");

    // Keyboard commit fires both onValueChange and onValueCommitted.
    await thumb.focus();
    await page.keyboard.press("PageUp");
    await expect(state).toHaveText("value: 285, committed: 285, commits: 1");

    // Pointer drag emits input live and commits once on release.
    const control = dial.locator("[data-control]");
    const p90 = await dialPoint(control, 90);
    const p180 = await dialPoint(control, 180);
    await page.mouse.move(p90.x, p90.y);
    await page.mouse.down();
    await expect(state).toHaveText(`value: ${p90.angle}, committed: 285, commits: 1`);
    await page.mouse.move(p180.x, p180.y, { steps: 3 });
    await expect(state).toHaveText(`value: ${p180.angle}, committed: 285, commits: 1`);
    await page.mouse.up();
    await expect(state).toHaveText(`value: ${p180.angle}, committed: ${p180.angle}, commits: 2`);

    // Form reset restores initial 45° and syncs bind:value signal.
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(thumb).toHaveAttribute("aria-valuenow", "45");
    await expect(state).toHaveText(`value: 45, committed: ${p180.angle}, commits: 2`);
    expect(warnings).toEqual([]);
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes on the page and island (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/angle-slider");
      expect(await axe(page)).toEqual([]);
      await page.goto("/angle-slider/island");
      await hydrated(page);
      expect(await axe(page)).toEqual([]);
    });
  }

  test("focus ring shows cleanly on Control, targets are >=24px, and 320px reflow + text spacing pass", async ({
    page,
  }) => {
    await page.goto("/angle-slider");
    await lastNavLink(page).focus();
    await page.keyboard.press("Tab");

    const dial = page.getByTestId("rotation-dial");
    const thumb = dial.getByRole("slider");
    await expect(thumb).toBeFocused();

    const outlines = await dial.evaluate((el) => {
      const control = getComputedStyle(el.querySelector("[data-control]")!);
      const slider = getComputedStyle(el.querySelector("[data-thumb]")!);
      return {
        control: `${control.outlineWidth} ${control.outlineStyle}`,
        thumb: slider.outlineStyle,
      };
    });
    expect(outlines).toEqual({ control: "2px solid", thumb: "none" });

    await page.setViewportSize({ width: 320, height: 640 });
    expect(await smallTargets(page.locator("main"))).toEqual([]);
    await page.addStyleTag({ content: TEXT_SPACING });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(await clipped(page.locator("main"))).toEqual([]);
  });

  test("preserves distinct states and arm/marker contrast in forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/angle-slider");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");

    const styles = await page.evaluate(() => {
      const invalidCtrl = document.querySelector('[data-testid="invalid-dial"] [data-control]')!;
      const readonlyCtrl = document.querySelector('[data-testid="readonly-dial"] [data-control]')!;
      const disabledCtrl = document.querySelector('[data-testid="disabled-dial"] [data-control]')!;
      const thumbBefore = getComputedStyle(
        document.querySelector('[data-testid="rotation-dial"] [data-thumb]')!,
        "::before",
      );
      return {
        invalidWidth: getComputedStyle(invalidCtrl).borderTopWidth,
        readonlyStyle: getComputedStyle(readonlyCtrl).borderTopStyle,
        disabledStyle: getComputedStyle(disabledCtrl).borderTopStyle,
        // WebKit has no forced-color-adjust; it maps colours without it.
        armForcedAdjust: CSS.supports("forced-color-adjust", "none")
          ? thumbBefore.forcedColorAdjust
          : "none",
      };
    });
    expect(styles).toEqual({
      invalidWidth: "2px",
      readonlyStyle: "dotted",
      disabledStyle: "dashed",
      armForcedAdjust: "none",
    });
  });

  test("server-rendered page loads no island runtime", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "dev", "the dev server always loads Vite's client");
    await page.goto("/angle-slider");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("script[data-l-islands]")).toHaveCount(0);
  });
});
