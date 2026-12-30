// Editable (TASK-648): no-JS fallback, click/dblclick/keyboard Enter activation, IME isComposing
// Enter guard, CancelTrigger click without blur-submit race, Escape inside <dialog> reverting
// without closing the dialog + focus restoration, Editable.Textarea newline vs Cmd/Ctrl+Enter
// commit, bind:value + bind:editing island sync, Form submit/reset, Field invalid/disabled/
// readonly, localized labels, RTL, 320px reflow + >=24px targets + text spacing, forced-colors,
// and WCAG 2.2 AA axe in light & dark.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders native Input and Textarea directly and hides Preview and action triggers", async ({
    page,
  }) => {
    await page.goto("/editable");
    const single = page.getByTestId("single-editable");
    const input = single.locator("input[data-input]");
    await expect(input).toBeVisible();
    await expect(input).toHaveValue("Q4 Launch Plan");
    await expect(single.locator("[data-preview]")).toBeHidden();
    await expect(single.locator('button[data-action="edit"]')).toBeHidden();
    await expect(single.locator('button[data-action="submit"]')).toBeHidden();
    await expect(single.locator('button[data-action="cancel"]')).toBeHidden();

    const multi = page.getByTestId("multiline-editable");
    await expect(multi.locator("textarea[data-input]")).toBeVisible();
    await expect(multi.locator("[data-preview]")).toBeHidden();
  });
});

test.describe("Editable", () => {
  test("activates on click, dblclick, and keyboard Enter/Space, and commits on Enter", async ({
    page,
  }) => {
    await page.goto("/editable");

    // Click activation
    const single = page.getByTestId("single-editable");
    const preview = single.locator("[data-preview]");
    const input = single.locator("input[data-input]");

    await expect(preview).toBeVisible();
    await expect(input).toBeHidden();
    await preview.click();
    await expect(single).toHaveAttribute("data-editing", "");
    await expect(input).toBeFocused();
    await input.fill("Q1 Shipping Plan");
    await input.press("Enter");
    await expect(single).not.toHaveAttribute("data-editing", "");
    await expect(preview).toHaveText("Q1 Shipping Plan");
    await expect(preview).toBeFocused();

    // Double-click mode: single click does not open, keyboard Enter does (WCAG 2.1.1), dblclick does.
    const dbl = page.getByTestId("dblclick-editable");
    const dblPreview = dbl.locator("[data-preview]");
    const dblInput = dbl.locator("input[data-input]");

    await dblPreview.click();
    await expect(dbl).not.toHaveAttribute("data-editing", "");
    await dblPreview.focus();
    await page.keyboard.press("Enter");
    await expect(dbl).toHaveAttribute("data-editing", "");
    await expect(dblInput).toBeFocused();
    await dblInput.press("Escape");
    await expect(dbl).not.toHaveAttribute("data-editing", "");
    await expect(dblPreview).toBeFocused();

    await dblPreview.dblclick();
    await expect(dbl).toHaveAttribute("data-editing", "");
    await expect(dblInput).toBeFocused();
  });

  test("ignores Enter while IME is composing (isComposing / keyCode 229)", async ({ page }) => {
    await page.goto("/editable");
    const single = page.getByTestId("single-editable");
    const input = single.locator("input[data-input]");

    await single.locator("[data-preview]").click();
    await expect(single).toHaveAttribute("data-editing", "");
    await input.fill("日本語");

    await input.evaluate((el) => {
      el.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: "Enter",
          isComposing: true,
          bubbles: true,
          cancelable: true,
        }),
      );
      const safari = new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
      });
      Object.defineProperty(safari, "keyCode", { value: 229 });
      el.dispatchEvent(safari);
    });
    await expect(single).toHaveAttribute("data-editing", "");

    await input.press("Enter");
    await expect(single).not.toHaveAttribute("data-editing", "");
    await expect(single.locator("[data-preview]")).toHaveText("日本語");
  });

  test("clicking CancelTrigger reverts without premature blur-commit race", async ({ page }) => {
    await page.goto("/editable");
    const single = page.getByTestId("single-editable");
    const preview = single.locator("[data-preview]");
    const input = single.locator("input[data-input]");
    const cancel = single.getByRole("button", { name: "Cancel" });

    await preview.click();
    await input.fill("Draft to discard");
    await cancel.click();
    await expect(single).not.toHaveAttribute("data-editing", "");
    await expect(preview).toHaveText("Q4 Launch Plan");
    await expect(input).toHaveValue("Q4 Launch Plan");
    await expect(preview).toBeFocused();

    // Also verify simulated macOS Safari/Firefox focusout (relatedTarget === null) after pointerdown.
    await preview.click();
    await input.fill("Safari draft");
    const state = await single.evaluate((host) => {
      const btn = host.querySelector<HTMLButtonElement>('button[data-action="cancel"]')!;
      const inp = host.querySelector<HTMLInputElement>("input[data-input]")!;
      btn.dispatchEvent(
        new PointerEvent("pointerdown", { button: 0, bubbles: true, cancelable: true }),
      );
      inp.dispatchEvent(new FocusEvent("focusout", { relatedTarget: null, bubbles: true }));
      const stillEditing = host.hasAttribute("data-editing");
      btn.click();
      return {
        stillEditing,
        valueAfter: inp.value,
        editingAfter: host.hasAttribute("data-editing"),
      };
    });
    expect(state).toEqual({
      stillEditing: true,
      valueAfter: "Q4 Launch Plan",
      editingAfter: false,
    });
  });

  test("Escape inside <dialog> reverts and restores focus without closing the dialog", async ({
    page,
  }) => {
    await page.goto("/editable");
    await page.getByTestId("open-dialog").click();
    const dialog = page.getByTestId("editable-dialog");
    await expect(dialog).toBeVisible();

    const editable = page.getByTestId("dialog-editable");
    const preview = editable.locator("[data-preview]");
    const input = editable.locator("input[data-input]");

    await preview.click();
    await expect(editable).toHaveAttribute("data-editing", "");
    await input.fill("Aborted rename");
    await page.keyboard.press("Escape");

    // First Escape reverts Editable and keeps the dialog open, restoring focus to Preview.
    await expect(dialog).toBeVisible();
    await expect(editable).not.toHaveAttribute("data-editing", "");
    await expect(preview).toHaveText("Dialog item");
    await expect(preview).toBeFocused();

    // Second Escape closes the dialog cleanly.
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("Editable.Textarea inserts newline on Enter and commits on Ctrl/Meta+Enter", async ({
    page,
  }) => {
    await page.goto("/editable");
    const multi = page.getByTestId("multiline-editable");
    const preview = multi.locator("[data-preview]");
    const textarea = multi.locator("textarea[data-input]");

    await preview.click();
    await expect(multi).toHaveAttribute("data-editing", "");
    await textarea.focus();
    await textarea.press("End");
    await textarea.press("Enter");
    await page.keyboard.type("Third line");
    await expect(multi).toHaveAttribute("data-editing", "");
    expect(await textarea.inputValue()).toContain("Third line");

    await textarea.press("Control+Enter");
    await expect(multi).not.toHaveAttribute("data-editing", "");
    await expect(preview).toContainText("Third line");
    await expect(preview).toBeFocused();
  });

  test("syncs bind:value, bind:editing, commit, and revert inside an island", async ({ page }) => {
    await page.goto("/editable/island");
    const root = page.getByTestId("island-editable");
    const preview = root.locator("[data-preview]");
    const input = root.locator("input[data-input]");
    const valueLine = page.getByTestId("island-value");
    const editingLine = page.getByTestId("island-editing");
    const eventLine = page.getByTestId("island-event");

    await expect(valueLine).toHaveText("value: Roadmap v1");
    await expect(editingLine).toHaveText("editing: false");

    // External signal toggles editing on.
    await page.getByRole("button", { name: "Toggle editing" }).click();
    await expect(root).toHaveAttribute("data-editing", "");
    await expect(editingLine).toHaveText("editing: true");

    // Typing updates bound signal; Escape reverts BOTH DOM and bound signal!
    await input.fill("Temporary");
    await expect(valueLine).toHaveText("value: Temporary");
    await input.press("Escape");
    await expect(root).not.toHaveAttribute("data-editing", "");
    await expect(editingLine).toHaveText("editing: false");
    await expect(valueLine).toHaveText("value: Roadmap v1");
    await expect(eventLine).toHaveText("event: revert:Roadmap v1");

    // External signal sets value while resting.
    await page.getByRole("button", { name: "Set v2" }).click();
    await expect(preview).toHaveText("Roadmap v2");

    // Commit via Save button updates everything cleanly.
    await preview.click();
    await input.fill("Roadmap v3");
    await root.getByRole("button", { name: "Save" }).click();
    await expect(editingLine).toHaveText("editing: false");
    await expect(valueLine).toHaveText("value: Roadmap v3");
    await expect(preview).toHaveText("Roadmap v3");
    await expect(eventLine).toHaveText("event: commit:Roadmap v3");
  });

  test("integrates with Form submit/reset, Field invalid/disabled/readonly, localized labels, and RTL", async ({
    page,
  }) => {
    await page.goto("/editable");

    // Localized Spanish labels
    const es = page.getByTestId("localized-editable");
    await expect(es.getByRole("button", { name: "Editar" })).toBeVisible();
    await es.getByRole("button", { name: "Editar" }).click();
    await expect(es.getByRole("button", { name: "Guardar" })).toBeVisible();
    await expect(es.getByRole("button", { name: "Cancelar" })).toBeVisible();
    await es.getByRole("button", { name: "Cancelar" }).click();

    // Field invalid, disabled, readonly states
    await expect(page.getByTestId("invalid-editable")).toHaveAttribute("data-invalid", "");
    const disabled = page.getByTestId("disabled-editable");
    await expect(disabled).toHaveAttribute("data-disabled", "");
    await expect(disabled.locator("[data-preview]")).not.toHaveAttribute("tabindex", "0");
    await expect(disabled.locator('button[data-action="edit"]')).toBeDisabled();

    const readOnly = page.getByTestId("readonly-editable");
    await expect(readOnly).toHaveAttribute("data-readonly", "");
    await expect(readOnly.locator("[data-preview]")).not.toHaveAttribute("tabindex", "0");
    await expect(readOnly.locator('button[data-action="edit"]')).toBeDisabled();

    // Form edit + submit + reset
    const formEditable = page.getByTestId("form-editable");
    await formEditable.locator("[data-preview]").click();
    await formEditable.locator("input[data-input]").fill("Lumiose Next");
    await formEditable.locator("input[data-input]").press("Enter");
    await expect(formEditable.locator("[data-preview]")).toHaveText("Lumiose Next");

    await page.getByTestId("editable-form").getByRole("button", { name: "Reset" }).click();
    await expect(formEditable.locator("[data-preview]")).toHaveText("Lumiose");
    await expect(formEditable.locator("input[data-input]")).toHaveValue("Lumiose");

    // Form submits the edited value cleanly
    await formEditable.locator("[data-preview]").click();
    await formEditable.locator("input[data-input]").fill("SubmittedProject");
    await formEditable.locator("input[data-input]").press("Enter");
    await page.getByTestId("editable-form").getByRole("button", { name: "Submit" }).click();
    await expect(page).toHaveURL(/project=SubmittedProject/);

    // RTL layout: Control buttons move to the inline-end (left) side of Area.
    await rtl(page);
    const single = page.getByTestId("single-editable");
    const areaBox = (await single.locator("[data-area]").boundingBox())!;
    const controlBox = (await single.locator("[data-control]").boundingBox())!;
    expect(controlBox.x).toBeLessThan(areaBox.x);
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes on resting, editing, and island views (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/editable");
      expect(await axe(page)).toEqual([]);

      // Also check while editing (SubmitTrigger + CancelTrigger + focused Input visible).
      await page.getByTestId("single-editable").locator("[data-preview]").click();
      await expect(page.getByTestId("single-editable")).toHaveAttribute("data-editing", "");
      expect(await axe(page)).toEqual([]);

      await page.goto("/editable/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("targets are at least 24px and reflows cleanly at 320px with text spacing", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/editable");
    expect(await smallTargets(page.locator("main"))).toEqual([]);
    await page.getByTestId("single-editable").locator("[data-preview]").click();
    expect(await smallTargets(page.locator("main"))).toEqual([]);

    await page.addStyleTag({ content: TEXT_SPACING });
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(wide).toBeLessThanOrEqual(0);
    expect(await clipped(page.locator("main"))).toEqual([]);
  });

  test("keeps icon masks visible in forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/editable");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    // WebKit has no forced-color-adjust; it maps colours without it.
    test.skip(
      !(await page.evaluate(() => CSS.supports("forced-color-adjust", "none"))),
      "no forced-color-adjust in this engine",
    );
    const adjust = await page
      .getByTestId("single-editable")
      .locator('button[data-action="edit"]')
      .evaluate((el) => getComputedStyle(el, "::before").forcedColorAdjust);
    expect(adjust).toBe("none");
  });
});
