// Date Field (TASK-646): progressive native date/datetime-local/time fields, no-JS plain native
// fallback with trigger hidden, Firefox's own picker button in place of the trigger, Trigger click
// calling showPicker() with focus() fallback, single-frame focus geometry, bind:value island sync,
// form submit/reset, disabled/readonly/fieldset propagation, localized labels, RTL, 320px reflow
// (including datetime-local), forced colors, and WCAG 2.2 AA axe checks in light and dark.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";
import { skipIn } from "./browsers.ts";

const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the native picker opens in the reserved trigger space in LTR and RTL", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "chromium", "Chromium exposes the native picker indicator");
    await page.goto("/date-field");
    const input = page.getByLabel("Event date", { exact: true });
    const field = input.locator("xpath=ancestor::lu-date-field");
    for (const dir of ["ltr", "rtl"]) {
      if (dir === "rtl") await rtl(page);
      const box = (await field.boundingBox())!;
      await page.mouse.click(box.x + (dir === "rtl" ? 18 : box.width - 18), box.y + box.height / 2);
      await expect(field.locator("input:open")).toHaveCount(1);
      await page.keyboard.press("Escape");
      await expect(field.locator("input:open")).toHaveCount(0);
    }
  });

  test("renders plain native temporal inputs with custom triggers hidden", async ({ page }) => {
    await page.goto("/date-field");
    const dateInput = page.getByLabel("Event date", { exact: true });
    await expect(dateInput).toHaveAttribute("type", "date");
    await expect(dateInput).toHaveValue("2026-05-01");
    await expect(dateInput.locator("xpath=ancestor::lu-date-field//button")).toBeHidden();

    const dtInput = page.getByLabel("Meeting date and time", { exact: true });
    await expect(dtInput).toHaveAttribute("type", "datetime-local");
    await expect(dtInput.locator("xpath=ancestor::lu-date-field//button")).toBeHidden();

    const timeInput = page.getByLabel("Alarm time", { exact: true });
    await expect(timeInput).toHaveAttribute("type", "time");
    await expect(timeInput.locator("xpath=ancestor::lu-date-field//button")).toBeHidden();
  });
});

test.describe("Date Field", () => {
  test("focusing each native date or time input thickens just its outer frame", async ({
    page,
  }) => {
    await page.goto("/date-field");
    for (const label of ["Event date", "Meeting date and time", "Alarm time"]) {
      const input = page.getByLabel(label, { exact: true });
      await input.focus();
      await expect(input.locator("xpath=ancestor::lu-date-field")).toHaveCSS(
        "outline-width",
        "2px",
      );
      await expect(input).toHaveCSS("outline-style", "none");
    }
  });

  test("native date and time inputs show focus alone and inside Input Group", async ({ page }) => {
    await page.goto("/date-field");
    for (const type of ["date", "datetime-local", "time"]) {
      await page.evaluate((inputType) => {
        const input = document.createElement("input");
        input.className = "lu-input";
        input.type = inputType;
        const wrapper = document.createElement("div");
        wrapper.append(input);
        document.body.append(wrapper);
      }, type);
      const input = page.locator(`input.lu-input[type="${type}"]`);
      await input.focus();
      await expect(input).toHaveCSS("outline-width", "2px");
      const frame = input.locator("..");
      await frame.evaluate((el) => el.classList.add("lu-input-group"));
      await expect(frame).toHaveCSS("outline-width", "2px");
      await expect(input).toHaveCSS("outline-style", "none");
    }
  });

  test("submits edited values and restores defaults on form reset", async ({ page }) => {
    await page.goto("/date-field");
    const dateInput = page.getByLabel("Event date", { exact: true });
    const form = page.getByTestId("date-form");

    await dateInput.fill("2026-08-15");
    await expect(dateInput).toHaveValue("2026-08-15");

    const submitted = await form.evaluate((el: HTMLFormElement) => {
      return new FormData(el).get("eventDate");
    });
    expect(submitted).toBe("2026-08-15");

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(dateInput).toHaveValue("2026-05-01");
  });

  test("propagates disabled, readOnly, and dynamic fieldset disabled states", async ({ page }) => {
    await page.goto("/date-field");
    const disabledHost = page.getByTestId("disabled-date");
    await expect(disabledHost).toHaveAttribute("data-disabled", "");
    await expect(disabledHost.locator("input")).toBeDisabled();
    await expect(disabledHost.locator("button")).toBeDisabled();

    const readonlyHost = page.getByTestId("readonly-date");
    await expect(readonlyHost).toHaveAttribute("data-readonly", "");
    await expect(readonlyHost.locator("input")).toHaveAttribute("readonly", "");
    await expect(readonlyHost.locator("button")).toBeDisabled();

    // Dynamic fieldset disabled toggles data-disabled and the trigger button.
    const fieldset = page.getByTestId("dynamic-fieldset");
    const fsHost = page.getByTestId("fieldset-date");
    await expect(fsHost).not.toHaveAttribute("data-disabled", "");
    await expect(fsHost.locator("button")).toBeEnabled();

    await fieldset.evaluate((el: HTMLFieldSetElement) => {
      el.disabled = true;
    });
    await expect(fsHost).toHaveAttribute("data-disabled", "");
    await expect(fsHost.locator("button")).toBeDisabled();

    await fieldset.evaluate((el: HTMLFieldSetElement) => {
      el.disabled = false;
    });
    await expect(fsHost).not.toHaveAttribute("data-disabled", "");
    await expect(fsHost.locator("button")).toBeEnabled();
  });

  test("syncs bind:value cleanly inside an island including outside updates and form reset", async ({
    page,
  }) => {
    await page.goto("/date-field/island");
    const state = page.getByTestId("date-state");
    const dateInput = page.getByLabel("Release date", { exact: true });
    const timeInput = page.getByLabel("Release time", { exact: true });

    await expect(state).toHaveText("date: 2026-05-01, time: 09:30");

    await dateInput.fill("2026-07-04");
    await timeInput.fill("16:15");
    await expect(state).toHaveText("date: 2026-07-04, time: 16:15");

    await page.getByRole("button", { name: "Set date from outside" }).click();
    await expect(dateInput).toHaveValue("2026-10-20");
    await expect(state).toHaveText("date: 2026-10-20, time: 16:15");

    await page.getByRole("button", { name: "Reset" }).click();
    await expect(dateInput).toHaveValue("2026-05-01");
    await expect(timeInput).toHaveValue("09:30");
    await expect(state).toHaveText("date: 2026-05-01, time: 09:30");
  });

  test("in Firefox, the trigger gives way to the browser's own picker button", async ({
    page,
    browserName,
  }) => {
    test.skip(browserName !== "firefox", "only Firefox draws a picker button that no CSS hides");
    await page.goto("/date-field");
    for (const name of ["Event date", "Meeting date and time", "Alarm time"]) {
      const host = page.getByLabel(name, { exact: true }).locator("xpath=ancestor::lu-date-field");
      // Defined, so the trigger would show where the browser's indicator can be hidden.
      await expect.poll(() => host.evaluate((el) => el.matches(":defined"))).toBe(true);
      await expect(host.locator("button")).toBeHidden();
    }
  });
});

test.describe("Date Field trigger", () => {
  // Firefox draws its own picker button inside the input, which no CSS hides, so date-field.css
  // hides the trigger there; the test above checks that.
  skipIn(["firefox"], "Firefox keeps its own picker button and hides the trigger");

  test("clicking the trigger calls input.showPicker() and falls back to focus() when it throws", async ({
    page,
  }) => {
    await page.goto("/date-field");
    const input = page.getByLabel("Event date", { exact: true });
    const group = input.locator("xpath=ancestor::lu-date-field");
    const trigger = group.getByRole("button", { name: "Choose date" });

    // Spy on showPicker() so headless Chromium records the invocation without blocking on a native dialog.
    await input.evaluate((el: HTMLInputElement) => {
      el.dataset.pickerCalls = "0";
      el.showPicker = () => {
        el.dataset.pickerCalls = String(Number(el.dataset.pickerCalls ?? "0") + 1);
      };
    });
    await trigger.click();
    await expect(input).toHaveAttribute("data-picker-calls", "1");

    // When showPicker() throws (e.g. restricted browser / iframe), clicking the trigger focuses the input.
    await input.evaluate((el: HTMLInputElement) => {
      el.showPicker = () => {
        throw new DOMException("Not allowed", "NotAllowedError");
      };
    });
    await trigger.click();
    await expect(input).toBeFocused();
  });

  test("focusing the trigger rings only the button, not the frame", async ({ page }) => {
    await page.goto("/date-field");
    const group = page
      .getByLabel("Event date", { exact: true })
      .locator("xpath=ancestor::lu-date-field");
    const trigger = group.locator("button");

    await trigger.focus();
    const triggerState = await group.evaluate((el) => ({
      groupOutline: getComputedStyle(el).outlineStyle,
      buttonOutline: getComputedStyle(el.querySelector("button")!).outlineStyle,
    }));
    expect(triggerState).toEqual({ groupOutline: "none", buttonOutline: "solid" });
  });

  test("uses localized trigger labels for date, datetime-local, and time", async ({ page }) => {
    await page.goto("/date-field");
    await expect(page.getByRole("button", { name: "Elegir fecha", exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Elegir fecha y hora", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Elegir hora", exact: true })).toBeVisible();
  });

  test("mirrors the trigger button cleanly to the inline-end side in RTL", async ({ page }) => {
    await page.goto("/date-field");
    await rtl(page);
    const input = page.getByLabel("Event date", { exact: true });
    const trigger = input
      .locator("xpath=ancestor::lu-date-field")
      .getByRole("button", { name: "Choose date" });
    const field = input.locator("xpath=ancestor::lu-date-field");
    const fieldBox = (await field.boundingBox())!;
    const triggerBox = (await trigger.boundingBox())!;
    expect(triggerBox.x - fieldBox.x).toBeCloseTo(1);
    expect(
      await trigger.evaluate((el) => {
        const box = el.getBoundingClientRect();
        return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2) === el;
      }),
    ).toBe(true);
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes on the page and island (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/date-field");
      expect(await axe(page)).toEqual([]);
      await page.goto("/date-field/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("targets are at least 24px and reflows cleanly at 320px (including datetime-local) with text spacing", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/date-field");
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
    await page.goto("/date-field");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    const invalidOutline = await page
      .getByTestId("invalid-date")
      .evaluate(
        (el) => `${getComputedStyle(el).outlineWidth} ${getComputedStyle(el).outlineStyle}`,
      );
    expect(invalidOutline).toBe("2px solid");
    const disabledBorder = await page
      .getByTestId("disabled-date")
      .evaluate((el) => getComputedStyle(el).borderTopStyle);
    expect(disabledBorder).toBe("dashed");
  });
});
