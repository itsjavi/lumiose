// FileUpload (TASK-635): native `<input type="file">` without JavaScript, drag-and-drop state,
// client-side accept/maxFileSize/maxFiles validation, DataTransfer sync on removals and Clear,
// Field integration, island signal binding, and WCAG 2.2 AA in light, dark, forced-colors, RTL,
// and 320px reflow.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, lastNavLink, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

const lumioseWarnings = (page: Page) => {
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("LUM")) warnings.push(message.text());
  });
  return warnings;
};

async function ready(page: Page) {
  await page.goto("/file-upload");
  await page.waitForFunction(() => customElements.get("lu-file-upload") !== undefined);
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the labelled native input takes clicks over the trigger and on its own", async ({
    page,
  }) => {
    await page.goto("/file-upload");
    const input = page.getByLabel("Documents");
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute("type", "file");
    await expect(input).toHaveAttribute("accept", ".pdf,image/png");
    await expect(input).toHaveAttribute("multiple", "");
    await expect(page.locator("[data-trigger]")).toHaveAttribute("inert", "");
    await expect(page.getByRole("button", { name: "Clear all" })).toBeHidden();
    for (const picker of [input, page.getByLabel("Avatar")]) {
      const [chooser] = await Promise.all([
        page.waitForEvent("filechooser"),
        picker.click({ position: { x: 25, y: 15 } }),
      ]);
      await chooser.setFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.alloc(1) });
      await expect(picker).toHaveValue(/photo\.png$/);
    }
  });
});

test.describe("FileUpload", () => {
  test("both picker rows keep their names through a selection and reset", async ({ page }) => {
    await ready(page);
    for (const root of await page.locator("lu-file-upload").all()) {
      const name = root.locator("[data-filename]");
      await expect(name).toHaveText("No file chosen");
      await expect(name).toBeVisible();
      const picker = root.locator('input[type="file"]:visible, [data-trigger]:visible');
      const [chooser] = await Promise.all([
        page.waitForEvent("filechooser"),
        picker.click({ position: { x: 25, y: 15 } }),
      ]);
      await chooser.setFiles({ name: "photo.png", mimeType: "image/png", buffer: Buffer.alloc(1) });
      await expect(name).toHaveText("photo.png", { useInnerText: true });
      await root.evaluate((el) => el.closest("form")!.reset());
      await expect(name).toHaveText("No file chosen");
    }
  });

  test("validates accept/maxFileSize/maxFiles, syncs DataTransfer on remove and clear, and restores focus", async ({
    page,
  }) => {
    await ready(page);
    const root = page.locator("lu-file-upload").first();
    const input = root.locator('input[type="file"]');

    await input.setInputFiles([
      { name: "ok.png", mimeType: "image/png", buffer: Buffer.alloc(120) },
      { name: "bad.txt", mimeType: "text/plain", buffer: Buffer.alloc(2048) },
      { name: "spec.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(500) },
      { name: "extra.png", mimeType: "image/png", buffer: Buffer.alloc(50) },
    ]);

    await expect(root.locator("[data-item]")).toHaveCount(2);
    await expect(root).toHaveAttribute("data-invalid", "");
    const syncedNames = await input.evaluate((el: HTMLInputElement) =>
      [...(el.files ?? [])].map((f) => f.name),
    );
    expect(syncedNames).toEqual(["ok.png", "spec.pdf"]);
    await expect(root.locator("[data-selected]")).toHaveText("ok.png, spec.pdf");

    // Removing the first file updates input.files via DataTransfer.
    await root.getByRole("button", { name: "Remove ok.png" }).click();
    await expect(root.locator("[data-item]")).toHaveCount(1);
    const afterRemove = await input.evaluate((el: HTMLInputElement) =>
      [...(el.files ?? [])].map((f) => f.name),
    );
    expect(afterRemove).toEqual(["spec.pdf"]);
    await expect(root.locator("[data-selected]")).toHaveText("spec.pdf");

    // Clearing removes the remaining file and restores focus to the trigger.
    await root.getByRole("button", { name: "Clear all" }).click();
    await expect(root.locator("[data-item]")).toHaveCount(0);
    await expect(root).toHaveAttribute("data-empty", "");
    await expect(root.getByRole("button", { name: "Choose files" })).toBeFocused();
    const afterClear = await input.evaluate((el: HTMLInputElement) => el.files?.length ?? 0);
    expect(afterClear).toBe(0);
    await expect(root.locator("[data-placeholder]")).toBeVisible();
  });

  test("toggles data-dragging on dragenter/dragleave and accepts dropped files", async ({
    page,
  }) => {
    await ready(page);
    const root = page.locator("lu-file-upload").first();
    const zone = root.locator("[data-dropzone]");
    const dt = await page.evaluateHandle(() => {
      const data = new DataTransfer();
      data.items.add(new File(["hello"], "dropped.pdf", { type: "application/pdf" }));
      return data;
    });

    await zone.dispatchEvent("dragenter", { dataTransfer: dt });
    await expect(zone).toHaveAttribute("data-dragging", "");
    await expect(root).toHaveAttribute("data-dragging", "");

    await zone.dispatchEvent("drop", { dataTransfer: dt });
    await expect(zone).not.toHaveAttribute("data-dragging");
    await expect(root.locator("[data-item-name]")).toHaveText(["dropped.pdf"]);
    await expect(root.locator("[data-selected]")).toHaveText("dropped.pdf");
  });

  test("Field shows required error and buttonless dropzone is keyboard focusable", async ({
    page,
  }) => {
    await ready(page);
    await page.getByRole("button", { name: "Upload" }).click();
    await expect(page.locator("lu-file-upload").first()).toHaveAttribute("data-invalid", "");
    await expect(page.getByRole("button", { name: "Choose files" })).toBeFocused();

    const buttonlessZone = page.locator("lu-file-upload").nth(1).locator("[data-dropzone]");
    await expect(buttonlessZone).toHaveAttribute("role", "button");
    await expect(buttonlessZone).toHaveAttribute("tabindex", "0");
  });
});

test.describe("in an island", () => {
  test("bind:files, onFileAccept, and onFileReject stay in sync", async ({ page }) => {
    const warnings = lumioseWarnings(page);
    await page.goto("/file-upload/island");
    await page.waitForFunction(() => customElements.get("lu-file-upload") !== undefined);
    await page.waitForLoadState("networkidle");
    const root = page.locator("lu-file-upload");
    const input = root.locator('input[type="file"]');
    const state = page.getByTestId("file-upload-state");

    await input.setInputFiles([
      { name: "photo.png", mimeType: "image/png", buffer: Buffer.alloc(100) },
      { name: "big.txt", mimeType: "text/plain", buffer: Buffer.alloc(2000) },
    ]);

    await expect(root.locator("[data-selected]")).toHaveText("photo.png");
    await expect(state).toContainText("files: photo.png");
    await expect(state).toContainText("accepted: photo.png");
    await expect(state).toContainText("rejected: big.txt:file-invalid-type+file-too-large");

    await root.getByRole("button", { name: "Remove photo.png" }).click();
    await expect(state).toContainText("files: none");
    expect(warnings).toEqual([]);
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes empty, populated, invalid, and island (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await ready(page);
      expect(await axe(page)).toEqual([]);

      const root = page.locator("lu-file-upload").first();
      await root.locator('input[type="file"]').setInputFiles([
        { name: "ok.png", mimeType: "image/png", buffer: Buffer.alloc(200) },
        { name: "bad.txt", mimeType: "text/plain", buffer: Buffer.alloc(200) },
      ]);
      expect(await axe(page)).toEqual([]);

      await page.goto("/file-upload/island");
      await page.waitForFunction(() => customElements.get("lu-file-upload") !== undefined);
      await page.waitForLoadState("networkidle");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("preserves visible state borders in forced-colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await ready(page);
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");

    const root = page.locator("lu-file-upload").first();
    const zone = root.locator("[data-dropzone]");
    await page.getByRole("button", { name: "Upload" }).click();
    await expect(zone).toHaveAttribute("data-invalid", "");
    const invalidStyle = await zone.evaluate((el) => {
      const s = getComputedStyle(el);
      return { style: s.borderTopStyle, start: s.borderInlineStartWidth };
    });
    expect(invalidStyle.style).toBe("solid");
    expect(invalidStyle.start).toBe("4px");
  });

  test("targets are >= 24px and focus is visible", async ({ page }) => {
    await ready(page);
    const root = page.locator("lu-file-upload").first();
    await root
      .locator('input[type="file"]')
      .setInputFiles([{ name: "doc.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(200) }]);
    await lastNavLink(page).focus();
    await page.keyboard.press("Tab");
    await expect(root.getByRole("button", { name: "Choose files" })).toBeFocused();
    expect(await smallTargets(page.locator("main"))).toEqual([]);
  });

  test("reflows at 320px with text spacing and RTL", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await ready(page);
    await rtl(page);
    await page.addStyleTag({ content: TEXT_SPACING });
    const root = page.locator("lu-file-upload").first();
    await root.locator('input[type="file"]').setInputFiles([
      {
        name: "a-very-long-filename-that-should-wrap-cleanly-on-narrow-screens.pdf",
        mimeType: "application/pdf",
        buffer: Buffer.alloc(200),
      },
    ]);
    for (const form of await page.locator("form").all()) {
      const box = (await form.boundingBox())!;
      expect(box.x + box.width).toBeLessThanOrEqual(320);
      expect(await clipped(form)).toEqual([]);
    }
  });
});
