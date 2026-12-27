// Textarea (TASK-629): native `<textarea>` with Field wiring, Form values refill, onFormReset,
// bind:value, optional autoResize (`field-sizing: content` with progressive-enhancement fallback),
// single-frame focus, light/dark/forced-colors/RTL, and WCAG 2.2 AA.
import { expect, test, type Page } from "@playwright/test";
import {
  axDescription,
  axe,
  clipped,
  focusRing,
  forcedColorsIssues,
  lastNavLink,
  SCHEMES,
  smallTargets,
  TEXT_SPACING,
} from "./a11y.ts";

const lumioseWarnings = (page: Page) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("LUM")) warnings.push(message.text());
  });
  return warnings;
};

const bio = (page: Page) => page.getByRole("textbox", { name: "Bio" });
const autoNote = (page: Page) => page.getByRole("textbox", { name: "Auto-resizing note" });
const saveButton = (page: Page) => page.getByRole("button", { name: "Save" });

async function ready(page: Page) {
  await page.goto("/textarea");
  await expect(bio(page)).toHaveAccessibleDescription(/At least 5 characters/);
}

async function hydrated(page: Page) {
  const state = page.getByTestId("textarea-state");
  await expect(async () => {
    await page.getByTestId("set-signals").click();
    await expect(state).toContainText("bio: Updated from signal", { timeout: 250 });
  }).toPass();
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("validates natively, refills Form values on failed action, and submits cleanly", async ({
    page,
  }) => {
    await page.goto("/textarea");
    await saveButton(page).click();
    await expect(page).toHaveURL(/\/textarea$/);
    expect(
      await bio(page).evaluate((el) => (el as HTMLTextAreaElement).validity.valueMissing),
    ).toBe(true);

    // Failed action: error shown, values refilled, disabled textarea excluded.
    await bio(page).fill("taken");
    await autoNote(page).fill("Draft line 1\nDraft line 2");
    await saveButton(page).click();
    await expect(page.getByText("That bio is reserved.")).toBeVisible();
    await expect(bio(page)).toHaveAttribute("aria-invalid", "true");
    await expect(bio(page)).toHaveValue("taken");
    await expect(autoNote(page)).toHaveValue("Draft line 1\nDraft line 2");
    await expect(page.getByRole("textbox", { name: "Locked note" })).toHaveValue("Cannot edit");

    // Valid submission: submits textarea values and omits disabled field.
    await bio(page).fill("Hello from Lumiose");
    await saveButton(page).click();
    const saved = page.getByTestId("saved");
    await expect(saved).toContainText("bio=Hello+from+Lumiose");
    await expect(saved).toContainText("note=Draft+line+1");
    await expect(saved).not.toContainText("locked=");
  });
});

test.describe("Field and Form integration", () => {
  test("shows constraint validation in Field.Error, refills on server error, and resets", async ({
    page,
  }) => {
    await ready(page);
    await saveButton(page).click();
    await expect(bio(page)).toBeFocused();
    await expect(bio(page)).toHaveAttribute("aria-invalid", "true");
    await expect
      .poll(() => axDescription(bio(page)))
      .toMatch(/At least 5 characters.*(fill out|fill in)/i);

    await bio(page).fill("abc");
    await expect.poll(() => axDescription(bio(page))).toMatch(/lengthen|at least 5/i);
    await bio(page).fill("taken");
    await expect(bio(page)).not.toHaveAttribute("aria-invalid");
    await autoNote(page).fill("Keep this draft");
    await saveButton(page).click();
    await expect(page.getByText("That bio is reserved.")).toBeVisible();
    await expect(bio(page)).toHaveAttribute("aria-invalid", "true");
    await expect(autoNote(page)).toHaveValue("Keep this draft");

    // Editing clears the server error; reset clears errors and restores defaults.
    await bio(page).fill("Ada Lovelace");
    await expect(page.getByText("That bio is reserved.")).toBeHidden();
    await expect(bio(page)).not.toHaveAttribute("aria-invalid");
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(bio(page)).toHaveValue("taken");
    await expect(autoNote(page)).toHaveValue("Keep this draft");
  });
});

test.describe("autoResize", () => {
  test("grows and shrinks natively via CSS field-sizing: content", async ({ page }) => {
    await ready(page);
    const note = autoNote(page);
    await expect(note).toHaveAttribute("data-auto-resize", "");
    const single = (await note.boundingBox())!.height;
    await note.fill("Line 1\nLine 2\nLine 3\nLine 4\nLine 5\nLine 6");
    const tall = (await note.boundingBox())!.height;
    expect(tall).toBeGreaterThan(single + 40);

    await note.fill("Line 1");
    const shrunk = (await note.boundingBox())!.height;
    expect(shrunk).toBeLessThan(tall - 40);
  });

  test("falls back progressively via JS when CSS field-sizing is unsupported", async ({ page }) => {
    // Simulate a browser without CSS `field-sizing: content` support.
    await page.addInitScript(() => {
      const orig = CSS.supports.bind(CSS);
      CSS.supports = ((...args: unknown[]) => {
        if (String(args[0]).includes("field-sizing")) return false;
        return (orig as (...a: unknown[]) => boolean)(...args);
      }) as typeof CSS.supports;
    });
    await ready(page);
    // Neutralize native `field-sizing` rule so layout uses the JS fallback height alone.
    await page.addStyleTag({
      content: "textarea[data-auto-resize] { field-sizing: fixed !important; }",
    });
    const note = autoNote(page);
    await note.fill("One");
    const single = (await note.boundingBox())!.height;
    await note.fill("1\n2\n3\n4\n5\n6\n7\n8");
    const tall = (await note.boundingBox())!.height;
    expect(tall).toBeGreaterThan(single + 60);

    // Native form reset shrinks the fallback height back to the default single line.
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(note).toHaveValue("Line 1");
    await expect.poll(async () => (await note.boundingBox())!.height).toBeLessThan(tall - 60);
  });
});

test.describe("in an island", () => {
  test("bind:value syncs both ways, grows autoResize, and follows form reset", async ({ page }) => {
    const warnings = lumioseWarnings(page);
    await page.goto("/textarea/island");
    const state = page.getByTestId("textarea-state");
    await expect(state).toHaveText("bio: First draft | note: Short | auto: true");

    const noteField = page.getByRole("textbox", { name: "Auto note" });
    const initialHeight = (await noteField.boundingBox())!.height;

    await hydrated(page);
    await expect(bio(page)).toHaveValue("Updated from signal");
    await expect(noteField).toHaveValue("Line 1\nLine 2\nLine 3\nLine 4\nLine 5\nLine 6");
    expect((await noteField.boundingBox())!.height).toBeGreaterThan(initialHeight + 40);

    // User edits write back to signals.
    await bio(page).fill("Typed by user");
    await noteField.fill("Edited");
    await expect(state).toHaveText("bio: Typed by user | note: Edited | auto: true");

    // Native form reset restores defaults and updates bound signals via onFormReset.
    await page.getByRole("button", { name: "Reset" }).click();
    await expect(bio(page)).toHaveValue("First draft");
    await expect(noteField).toHaveValue("Short");
    await expect(state).toHaveText("bio: First draft | note: Short | auto: true");

    // Toggling autoResize removes data-auto-resize.
    await page.getByTestId("toggle-auto").click();
    await expect(noteField).not.toHaveAttribute("data-auto-resize");
    expect(warnings).toEqual([]);
  });
});

test.describe("WCAG 2.2 AA, themes, forced colours and RTL", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes, with and without errors (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await ready(page);
      expect(await axe(page)).toEqual([]);
      await saveButton(page).click();
      await expect(bio(page)).toHaveAttribute("aria-invalid", "true");
      expect(await axe(page)).toEqual([]);
      await page.goto("/textarea/island");
      await expect(bio(page)).toHaveValue("First draft");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("single-frame focus ring (2.4.7), target size (2.5.8), reflow (1.4.10) and RTL", async ({
    page,
  }) => {
    await ready(page);
    await lastNavLink(page).focus();
    await page.keyboard.press("Tab");
    await expect(bio(page)).toBeFocused();
    expect(await focusRing(page)).toBe("2px solid");
    expect(await bio(page).evaluate((el) => getComputedStyle(el).outlineOffset)).toBe("-1px");

    await page.keyboard.press("Tab");
    await expect(autoNote(page)).toBeFocused();
    expect(await focusRing(page)).toBe("2px solid");
    expect(await smallTargets(page.locator("form"))).toEqual([]);

    // Reflow at 320px with WCAG text spacing and RTL direction.
    await page.setViewportSize({ width: 320, height: 640 });
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    await page.addStyleTag({ content: TEXT_SPACING });
    const form = page.locator("form");
    const box = (await form.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await clipped(form)).toEqual([]);
  });

  test("keeps boundary and invalid indicator in forced-colors: active", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await ready(page);
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    expect(await forcedColorsIssues(page.locator("main"))).toEqual([]);
    await saveButton(page).click();
    await expect(bio(page)).toHaveAttribute("aria-invalid", "true");
    expect(await focusRing(page)).toBe("2px solid");
  });

  test("loads zero scripts for plain Textarea and only field + textarea scripts for autoResize", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "dev", "the dev server always loads Vite's client");
    const plainScripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") plainScripts.push(new URL(request.url()).pathname);
    });
    await page.goto("/textarea/plain");
    await page.waitForLoadState("networkidle");
    expect(plainScripts).toEqual([]);

    const autoScripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") autoScripts.push(new URL(request.url()).pathname);
    });
    await ready(page);
    expect(autoScripts.toSorted()).toEqual([
      expect.stringMatching(/\/field\.script-[\w-]+\.js$/),
      expect.stringMatching(/\/textarea\.script-[\w-]+\.js$/),
    ]);
    await expect(page.locator("script[data-l-islands]")).toHaveCount(0);
  });
});
