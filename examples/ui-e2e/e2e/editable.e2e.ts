// Editable (TASK-648, TASK-660): one tab stop per action and the preview's role and name,
// no-JS fallback, click/dblclick/keyboard Enter activation, IME isComposing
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
    // The Edit button is the field's one tab stop, so focus returns there (TASK-660).
    await expect(single.locator('button[data-action="edit"]')).toBeFocused();

    // Double-click mode: single click does not open, the keyboard does (WCAG 2.1.1), dblclick does.
    const dbl = page.getByTestId("dblclick-editable");
    const dblPreview = dbl.locator("[data-preview]");
    const dblInput = dbl.locator("input[data-input]");
    const dblEdit = dbl.getByRole("button", { name: "Edit Summary" });

    await dblPreview.click();
    await expect(dbl).not.toHaveAttribute("data-editing", "");
    await dblEdit.focus();
    await page.keyboard.press("Enter");
    await expect(dbl).toHaveAttribute("data-editing", "");
    await expect(dblInput).toBeFocused();
    await dblInput.press("Escape");
    await expect(dbl).not.toHaveAttribute("data-editing", "");
    await expect(dblEdit).toBeFocused();

    await dblPreview.dblclick();
    await expect(dbl).toHaveAttribute("data-editing", "");
    await expect(dblInput).toBeFocused();
  });

  test("gives one tab stop per action: the Edit button, or a named preview button (TASK-660)", async ({
    page,
  }) => {
    await page.goto("/editable");

    // With an EditTrigger, the preview is plain text and the button carries the label.
    const single = page.getByTestId("single-editable");
    await expect(single).toMatchAriaSnapshot(`
      - text: Document title Q4 Launch Plan
      - button "Edit Document title"
    `);
    await expect(single.locator("[data-preview]")).not.toHaveAttribute("tabindex", /.*/);

    // Without one, the preview is the button: named by the label and the value, described "Edit".
    const own = page.getByTestId("preview-button-editable");
    const ownPreview = own.getByRole("button", { name: "Meeting name Weekly sync" });
    await expect(own).toMatchAriaSnapshot(`
      - text: Meeting name
      - button "Meeting name Weekly sync"
    `);
    await expect(ownPreview).toHaveAccessibleDescription("Edit");

    // Read-only and disabled previews are text, with no button and no tab stop.
    await expect(page.getByTestId("readonly-editable")).toMatchAriaSnapshot(`
      - text: Fixed value
      - button "Edit Read-only field" [disabled]
    `);

    // Tab order: one stop per field.
    await single.getByRole("button", { name: "Edit Document title" }).focus();
    await page.keyboard.press("Tab");
    await expect(
      page.getByTestId("multiline-editable").locator('button[data-action="edit"]'),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      page.getByTestId("dblclick-editable").locator('button[data-action="edit"]'),
    ).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(ownPreview).toBeFocused();

    // Enter and Space start editing; Escape returns to the preview.
    for (const key of ["Enter", " "]) {
      await page.keyboard.press(key);
      await expect(own).toHaveAttribute("data-editing", "");
      await expect(own.locator("input[data-input]")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(ownPreview).toBeFocused();
    }

    // The editing cue: keyboard focus and hover show the pencil, which is absent at rest.
    const pencil = () =>
      own.locator("[data-preview]").evaluate((el) => getComputedStyle(el, "::after").maskImage);
    expect(await pencil()).not.toBe("none");
    await page.locator("h1").click();
    expect(await pencil()).toBe("none");
    await own.locator("[data-preview]").hover();
    expect(await pencil()).not.toBe("none");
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
    await expect(single.locator('button[data-action="edit"]')).toBeFocused();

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

    // First Escape reverts Editable and keeps the dialog open, restoring focus to the Edit button.
    await expect(dialog).toBeVisible();
    await expect(editable).not.toHaveAttribute("data-editing", "");
    await expect(preview).toHaveText("Dialog item");
    await expect(editable.locator('button[data-action="edit"]')).toBeFocused();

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
    await expect(multi.locator('button[data-action="edit"]')).toBeFocused();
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
