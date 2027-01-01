import { expect, test, type Locator, type Page } from "@playwright/test";

const button = (app: Locator, name: string | RegExp) =>
  app.getByRole("button", { name, exact: true });

async function gallery(page: Page, block: string) {
  await page.goto("/ui/blocks/?block=" + block);
  const app = page.locator(`[data-${block}]:visible`);
  await expect(app).toBeVisible();
  return app;
}

test("analytics filters the daily chart and compares releases over the same dates", async ({
  page,
}) => {
  const app = await gallery(page, "analytics");
  const ending = app.getByLabel("Ending on", { exact: true });
  await ending.fill("");
  await expect(app.getByRole("alert")).toContainText("Choose a date");
  await expect(app.getByRole("table")).toBeHidden();
  await ending.fill("2026-12-28");
  await button(app, "7 days").click();
  await app.getByLabel("Release", { exact: true }).selectOption("Slow Orbit");
  const panel = app.getByRole("tabpanel");
  await expect(panel.getByRole("listitem")).toHaveCount(7);
  await expect(panel.locator("[data-total]")).toHaveText("5,780");
  await expect(app.getByRole("row", { name: /Slow Orbit/ }).getByRole("cell")).toHaveText([
    "5,780",
    "387",
  ]);
  await app.getByRole("tab", { name: "Saves" }).click();
  await expect(panel.locator("[data-total]")).toHaveText("387");
  const peak = button(app, "Peak day");
  await peak.click();
  await expect(panel.getByText("Dec 27 · 67 saves")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(peak).toBeFocused();
});

test("artwork review tracks approvals and storage, rejects bad files and reads a local image", async ({
  page,
}) => {
  const app = await gallery(page, "library");
  const progress = app.getByRole("progressbar");
  await app.getByRole("img", { name: "Slow Orbit.png" }).press("Shift+F10");
  await app.getByRole("menuitem", { name: "Approve artwork" }).click();
  await expect(progress).toHaveAttribute("aria-valuetext", "2 of 3 approved");
  const approved = button(app, "Approved");
  await expect(approved).toHaveAttribute("aria-pressed", "true");
  await approved.press("ArrowRight");
  await expect(button(app, "Next file")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(app.getByRole("img", { name: "Half Light.jpg" })).toBeVisible();

  const picker = app.locator('input[type="file"]');
  await picker.setInputFiles({
    name: "note.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("notes"),
  });
  await expect(app.getByRole("alert")).toContainText("PNG or JPEG");
  await picker.setInputFiles({
    name: "broken.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("broken"),
  });
  await expect(app.getByRole("alert")).toContainText("could not be read");
  // Hold a real decode until the busy feedback has been observed, even on a fast machine.
  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode;
    const ready = new Promise<void>((resolve) => {
      document.addEventListener("continue-decode", () => resolve(), { once: true });
    });
    HTMLImageElement.prototype.decode = async function () {
      await ready;
      return decode.call(this);
    };
  });
  const image = await page.evaluate(
    () => document.createElement("canvas").toDataURL().split(",")[1]!,
  );
  await picker.setInputFiles({
    name: "session.png",
    mimeType: "image/png",
    buffer: Buffer.from(image, "base64"),
  });
  await expect(app.getByText("Reading artwork…")).toBeVisible();
  await page.evaluate(() => document.dispatchEvent(new Event("continue-decode")));
  const preview = app.getByRole("img", { name: "session.png" });
  await expect(preview).toBeVisible();
  await expect(preview.locator("img")).toHaveJSProperty("naturalWidth", 300);
  await expect(app.getByRole("alert")).toBeHidden();
  await expect(progress).toHaveAttribute("aria-valuetext", "2 of 4 approved");
  expect(
    await app.locator("meter").evaluate((meter) => (meter as HTMLMeterElement).value),
  ).toBeGreaterThan(6.5);
  await approved.click();
  await expect(progress).toHaveAttribute("aria-valuetext", "3 of 4 approved");
  await button(app, "Remove local file").click();
  await expect(progress).toHaveAttribute("aria-valuetext", "2 of 3 approved");
  await expect(app.locator("meter")).toHaveJSProperty("value", 6.5);
  await expect(preview).toHaveCount(0);
});

test("checkout validates quantities and addresses and ends at an editable review", async ({
  page,
}) => {
  const app = await gallery(page, "checkout");
  const copies = app.getByRole("spinbutton");
  const address = app.getByRole("combobox", { name: "Shipping address" });
  await expect(button(app, "Show saved addresses")).toBeVisible();
  const review = button(app, "Review order");
  await copies.fill("");
  await review.click();
  await expect(copies).toBeFocused();
  await expect(app.getByRole("alert")).toContainText("whole number");
  await copies.fill("1");
  await button(app, "Add a copy").click();
  await expect(app.locator("[data-total]")).toHaveText("£52.00");
  await address.fill("Unknown");
  await expect(app.getByText("No saved addresses match.")).toBeVisible();
  await review.click();
  await expect(address).toBeFocused();
  await expect(app.getByRole("alert")).toContainText("saved address");
  await address.fill("Bristol");
  await app.getByRole("option", { name: /Studio A/ }).click();
  await app.getByLabel("Delivery speed").selectOption("9");
  await copies.fill("1.5");
  await expect(app.locator("[data-subtotal]")).toHaveText("—");
  await expect(app.locator("[data-total]")).toHaveText("—");
  await review.click();
  await expect(copies).toBeFocused();
  await expect(copies).toHaveAttribute("aria-invalid", "true");
  await expect(app.getByRole("alert")).toContainText("whole number");
  await copies.fill("2");
  await review.click();
  await expect(app.getByRole("heading", { name: "Review delivery" })).toBeFocused();
  await expect(app.locator("[data-address]")).toHaveText("Studio A, 24 Signal Street, Bristol");
  await expect(app.locator("[data-total]")).toHaveText("£57.00");
  await expect(app.getByText("No order has been placed or payment taken.")).toBeVisible();
  await button(app, "Edit order").click();
  await expect(copies).toBeFocused();
  await expect(copies).toHaveValue("2");
  await expect(address).toHaveValue(/Bristol/);
  await button(app, "Remove a copy").click();
  await expect(app.locator("[data-total]")).toHaveText("£33.00");
});

test("studio notes previews a mention and literal markup and copies the article's sample", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (value: string) => {
          document.documentElement.dataset.copied = value;
        },
      },
    });
  });
  const app = await gallery(page, "writing");
  const headline = app.getByLabel("Headline");
  const note = app.getByLabel("Release note", { exact: true });
  const preview = button(app, "Preview article");
  await headline.fill("  ");
  await preview.click();
  await expect(headline).toBeFocused();
  await expect(app.getByRole("alert")).toBeVisible();
  await headline.fill("The closing doors");
  await note.fill("A <strong>loop</strong> by @ine");
  await app.getByRole("option", { name: /Inez Costa/ }).click();
  await expect(note).toHaveValue(/by @inez/);
  await preview.click();
  const article = app.getByRole("article");
  await expect(article.getByRole("heading", { name: "The closing doors" })).toBeFocused();
  await expect(article.locator("[data-note]")).toHaveText("A <strong>loop</strong> by @inez");
  await expect(article.locator("[data-note] strong")).toHaveCount(0);
  await button(app, "Jump to").press("Enter");
  await app.getByRole("link", { name: "Timing code" }).click();
  await expect(article.getByRole("heading", { name: "Timing code" })).toBeFocused();
  await button(app, "Copy code").click();
  await expect(app.locator("lu-clipboard")).toHaveAttribute("data-copied", "");
  expect(await page.evaluate(() => document.documentElement.dataset.copied)).toBe(
    await article.locator("pre code").textContent(),
  );
  await button(app, "Edit note").click();
  await expect(headline).toBeFocused();
  await expect(note).toHaveValue(/by @inez/);
});

test("studio blocks reflow in a 270px RTL panel with spacious controls", async ({ page }) => {
  await page.goto("/ui/blocks/");
  for (const slug of ["analytics", "library", "checkout", "writing"]) {
    await page.locator(`[data-block-link="${slug}"]`).click();
    const app = page.locator(`[data-${slug}]:visible`);
    const overflow = await app.evaluate((el) => {
      el.setAttribute("dir", "rtl");
      el.style.inlineSize = "270px";
      el.style.setProperty("--lu-density", "1");
      return el.scrollWidth - el.clientWidth;
    });
    expect(overflow, slug).toBeLessThanOrEqual(1);
  }
});

test("Compare shares filters, approvals, quantities and drafts while keeping focus and popovers local", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 980 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  async function compare(slug: string) {
    await page.goto("/ui/theme-editor/?block=" + slug);
    const toggle = page.locator("#compare");
    if ((await toggle.getAttribute("aria-pressed")) !== "true") await toggle.click();
    const panes = page.locator(`[data-${slug}]:visible`);
    await expect(panes).toHaveCount(2);
    return [panes.first(), panes.last()] as const;
  }
  const [left, right] = await compare("analytics");
  await button(left, "7 days").click();
  await expect(button(right, "7 days")).toHaveAttribute("aria-pressed", "true");
  await button(right, "Peak day").click();
  await expect(left.locator(":popover-open")).toHaveCount(0);
  await expect(right.locator(":popover-open")).toHaveCount(1);

  const [first, second] = await compare("library");
  await button(second, /Glass Houses/).click();
  await button(second, "Approved").click();
  await expect(first.getByRole("img", { name: "Glass Houses.png" })).toBeVisible();
  await expect(button(first, "Approved")).toHaveAttribute("aria-pressed", "true");

  const [shop, copy] = await compare("checkout");
  await button(shop, "Add a copy").click();
  await expect(copy.getByRole("spinbutton")).toHaveValue("2");
  await expect(copy.locator("[data-total]")).toHaveText("£52.00");

  const [draft, mirror] = await compare("writing");
  await draft.getByLabel("Headline").fill("Live from Studio B");
  await expect(draft.getByLabel("Headline")).toBeFocused();
  await expect(mirror.getByLabel("Headline")).toHaveValue("Live from Studio B");
  await button(mirror, "Preview article").click();
  await expect(draft.getByLabel("Headline")).toBeHidden();
  await expect(mirror.getByRole("heading", { name: "Live from Studio B" })).toBeFocused();
});
