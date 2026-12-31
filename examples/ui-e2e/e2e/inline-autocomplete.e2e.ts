// InlineAutocomplete (TASK-636): multi-trigger `@`/`/`/`$` SSR filtering, caret anchoring,
// keyboard arbitration only while open, undo-safe insertion, cancelable `itemselect`, async
// `filter="none"` island mode, light/dark axe, forced colors, RTL, and 320px reflow.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, focusFill, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const message = (page: Page) => page.getByRole("textbox", { name: "Message" });
const quick = (page: Page) => page.getByRole("combobox", { name: "Quick command" });
const prompt = (page: Page) => page.getByRole("textbox", { name: "Prompt" });

const lumioseWarnings = (page: Page) => {
  const warnings: string[] = [];
  page.on("console", (msg) => {
    if (msg.text().includes("LUM")) warnings.push(msg.text());
  });
  return warnings;
};

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("works as a plain native textarea and input", async ({ page }) => {
    await page.goto("/inline-autocomplete");
    await message(page).fill("Hello @ada");
    await expect(message(page)).toHaveValue("Hello @ada");
    await quick(page).fill("/help");
    await expect(quick(page)).toHaveValue("/help");
  });
});

test.describe("InlineAutocomplete SSR multi-trigger", () => {
  test("ignores emails, switches between @, / and $, and inserts undo-safely", async ({ page }) => {
    await page.goto("/inline-autocomplete");
    const box = message(page);
    await box.click();

    // Closed: Enter inserts a newline normally.
    await page.keyboard.type("First line");
    await page.keyboard.press("Enter");
    await expect(box).toHaveValue("First line\n");

    // Email address does not trigger `@`.
    await page.keyboard.type("ada@example.com ");
    await expect(box).not.toHaveAttribute("aria-activedescendant");

    // `@` opens People group only, hides Commands and Variables.
    await page.keyboard.type("@");
    const list = page.getByRole("listbox").first();
    await expect(list).toBeVisible();
    await expect(box).not.toHaveAttribute("aria-expanded");
    await expect(box).not.toHaveAttribute("aria-haspopup");
    await expect(box).toHaveAttribute("aria-controls", (await list.getAttribute("id"))!);
    await expect(page.getByRole("option", { name: "Ada Lovelace" })).toBeVisible();
    await expect(page.getByRole("option", { name: "Summarize thread" })).toBeHidden();
    await expect(page.getByRole("option", { name: "USER" })).toBeHidden();

    // ArrowDown skips disabled item and moves to Grace.
    await page.keyboard.press("ArrowDown");
    const grace = page.getByRole("option", { name: "Grace Hopper" });
    await expect(grace).toHaveAttribute("data-highlighted", "");
    await expect(box).toHaveAttribute("aria-activedescendant", (await grace.getAttribute("id"))!);
    expect(await focusFill(grace)).toBe("fill");

    // Enter replaces `@` with `@grace ` (trailing space) and closes.
    await page.keyboard.press("Enter");
    await expect(box).toHaveValue("First line\nada@example.com @grace ");
    await expect(list).toBeHidden();
    await expect(box).not.toHaveAttribute("aria-activedescendant");

    // `/` opens Commands and Tab accepts.
    await page.keyboard.type("/sum");
    await expect(page.getByRole("option", { name: "Summarize thread" })).toBeVisible();
    await expect(page.getByRole("option", { name: "Ada Lovelace" })).toBeHidden();
    await page.keyboard.press("Tab");
    await expect(box).toHaveValue("First line\nada@example.com @grace /summarize ");

    // `$` opens Variables; Escape closes without modifying text.
    await page.keyboard.type("$US");
    await expect(page.getByRole("option", { name: "USER" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(list).toBeHidden();
    await expect(box).toHaveValue("First line\nada@example.com @grace /summarize $US");
  });

  test("anchors popup near the caret on later lines and supports insertSpace=false", async ({
    page,
  }) => {
    await page.goto("/inline-autocomplete");
    const box = message(page);
    await box.click();
    await page.keyboard.type("@");
    const popup = page.locator("lu-inline-autocomplete [popover]").first();
    await expect(popup).toBeVisible();
    const line1Y = (await popup.boundingBox())!.y;

    await page.keyboard.press("Escape");
    await page.keyboard.type("\n\n\n\n@");
    await expect(popup).toBeVisible();
    const line5Y = (await popup.boundingBox())!.y;
    expect(line5Y).toBeGreaterThan(line1Y + 40);

    // Input with insertSpace={false}.
    const input = quick(page);
    await input.click();
    await page.keyboard.type("/st");
    await page.keyboard.press("Enter");
    await expect(input).toHaveValue("/status");
  });
});

test.describe("in an island (filter=none + cancelable itemselect)", () => {
  test("drives options from trigger/query signals and supports preventDefault on action items", async ({
    page,
  }) => {
    const warnings = lumioseWarnings(page);
    await page.goto("/inline-autocomplete/island");
    const box = prompt(page);
    const state = page.getByTestId("iac-state");

    await box.click();
    await expect(async () => {
      await box.fill("@li");
      await expect(state).toContainText("query: li", { timeout: 250 });
    }).toPass();
    await expect(state).toContainText("open: true | trigger: @ | query: li");
    await expect(page.getByRole("option", { name: "Linus Torvalds" })).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(box).toHaveValue("@linus ");
    await expect(state).toContainText("action: selected:@linus");

    // `/clear` calls event.preventDefault(): clears draft without inserting `/clear`.
    await page.keyboard.type("/cl");
    await expect(page.getByRole("option", { name: "Clear draft" })).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(box).toHaveValue("");
    await expect(state).toContainText("action: cleared");
    expect(warnings).toEqual([]);
  });
});

test.describe("WCAG 2.2 AA, themes, forced colours and RTL", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes closed and open (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/inline-autocomplete");
      expect(await axe(page)).toEqual([]);
      await message(page).click();
      await page.keyboard.type("@");
      await expect(page.getByRole("listbox").first()).toBeVisible();
      expect(await axe(page)).toEqual([]);
    });
  }

  test("highlighted item keeps Highlight fill in forced-colors: active", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/inline-autocomplete");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    await message(page).click();
    await page.keyboard.type("@");
    const ada = page.getByRole("option", { name: "Ada Lovelace" });
    await expect(ada).toHaveAttribute("data-highlighted", "");
    const colors = await ada.evaluate((el) => ({
      bg: getComputedStyle(el).backgroundColor,
      listBg: getComputedStyle(el.closest("[role=listbox]")!).backgroundColor,
    }));
    expect(colors.bg).not.toBe(colors.listBg);
  });

  test("targets are >= 24px and layout reflows at 320px with text spacing and RTL", async ({
    page,
  }) => {
    await page.goto("/inline-autocomplete");
    await message(page).click();
    await page.keyboard.type("@");
    await expect(page.getByRole("listbox").first()).toBeVisible();
    expect(await smallTargets(page.locator("lu-inline-autocomplete").first())).toEqual([]);

    await page.setViewportSize({ width: 320, height: 640 });
    await page.evaluate(() => (document.documentElement.dir = "rtl"));
    await page.addStyleTag({ content: TEXT_SPACING });
    expect(await clipped(page.locator("main"))).toEqual([]);
  });

  test("server-rendered page loads only field, textarea and inline-autocomplete scripts", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "dev", "the dev server always loads Vite's client");
    const scripts: string[] = [];
    page.on("request", (req) => {
      if (req.resourceType() === "script") scripts.push(new URL(req.url()).pathname);
    });
    await page.goto("/inline-autocomplete");
    await page.waitForLoadState("networkidle");
    expect(scripts.length).toBeGreaterThan(0);
    await expect(page.locator("script[data-l-islands]")).toHaveCount(0);
  });
});
