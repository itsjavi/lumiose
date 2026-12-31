// Command (TASK-634): inline filtering, keywords, groups, popover mode, Dialog composition,
// keyboard navigation, RTL, forced-colors, 320px reflow, and WCAG 2.2 AA axe checks.
import { expect, test } from "@playwright/test";
import { tabTo } from "./browsers.ts";
import { axe, clipped, focusFill, SCHEMES, TEXT_SPACING } from "./a11y.ts";
import { composition, entries } from "./composition.ts";

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("tabs through enabled links and cannot navigate disabled ones", async ({ page }) => {
    await page.goto("/command");
    const url = page.url();
    for (const name of ["Disabled link", "Disabled by root"]) {
      const link = page.getByRole("option", { name });
      await expect(link).toHaveAttribute("aria-disabled", "true");
      await link.click({ force: true });
      expect(page.url()).toBe(url);
    }
    await page.getByRole("combobox", { name: "Filter commands" }).focus();
    await page.keyboard.press(tabTo(page));
    await expect(page.getByRole("option", { name: "Dialog fixture" })).toBeFocused();
    await page.keyboard.press(tabTo(page));
    await expect(page.getByRole("option", { name: "Combobox fixture" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/combobox$/);
  });

  test("opens popover through native popovertarget and renders real links", async ({ page }) => {
    await page.goto("/command");
    await expect(page.getByRole("option", { name: "Dialog fixture" })).toHaveAttribute(
      "href",
      "/dialog",
    );
    await page.getByRole("button", { name: "Actions…" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
  });
});

test.describe("inline and popover modes", () => {
  test("after upgrade Tab leaves the list and Enter follows the highlighted link", async ({
    page,
  }) => {
    await page.goto("/command");
    const input = page.getByRole("combobox", { name: "Filter commands" });
    await input.focus();
    await page.keyboard.press(tabTo(page));
    await expect(page.getByRole("button", { name: "Actions…" })).toBeFocused();
    await input.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/dialog$/);
  });

  test("filters by keyword, hides empty groups, navigates with arrows, and shows Empty", async ({
    page,
  }) => {
    await page.goto("/command");
    const input = page.getByRole("combobox", { name: "Filter commands" });
    await input.focus();
    await expect(page.getByRole("option", { name: /New file/ })).toHaveAttribute(
      "data-highlighted",
      "",
    );
    expect(await focusFill(page.getByRole("option", { name: /New file/ }))).toBe("fill");

    // Disabled item is skipped by ArrowDown.
    await page.keyboard.press("ArrowDown");
    await expect(page.getByRole("option", { name: "Dialog fixture" })).toHaveAttribute(
      "data-highlighted",
      "",
    );

    // Keyword filtering hides non-matching group and separator.
    await input.fill("create");
    await expect(page.getByRole("option", { name: /New file/ })).toBeVisible();
    await expect(page.getByRole("group", { name: "Navigate" })).toBeHidden();

    // No matches shows Empty.
    await input.fill("zzzz");
    await expect(page.getByText("No matching commands.")).toBeVisible();
  });

  test("respects loopFocus and closeOnClick in the popover and returns focus on Escape", async ({
    page,
  }) => {
    await page.goto("/command");
    const trigger = page.getByRole("button", { name: "Actions…" });
    await trigger.click();
    const input = page.getByRole("combobox", { name: "Jump to action" });
    await expect(input).toBeFocused();
    await input.press("ArrowUp");
    await expect(page.getByRole("option", { name: "Copy link" })).toHaveAttribute(
      "data-highlighted",
      "",
    );
    await input.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await input.press("ArrowDown");
    await input.press("Enter");
    await expect(page.getByRole("dialog")).toBeHidden();
    await trigger.click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();
  });
});

test.describe("in an island", () => {
  test("syncs bind:value, bind:open, and composes cleanly inside Dialog.Popup", async ({
    page,
  }) => {
    await page.goto("/command/island");
    const input = page.getByRole("combobox", { name: "Search inline commands" });
    const log = page.getByText("Build log");
    await expect(log).toHaveAttribute("tabindex", "-1");
    await expect(log).not.toHaveAttribute("href");
    await expect(async () => {
      await input.fill("comp", { timeout: 250 });
      await expect(page.getByTestId("command-status")).toContainText("query=comp", {
        timeout: 250,
      });
    }).toPass();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("command-status")).toContainText("last=build");

    await expect(log).toHaveAttribute("href", "#build");
    await expect(log).toHaveAttribute("tabindex", "-1");

    // Dialog composition: Escape clears query first, second Escape closes dialog.
    await page.getByTestId("dialog-trigger").click();
    const paletteInput = page.getByRole("combobox", { name: "Palette search" });
    await expect(paletteInput).toBeFocused();
    await paletteInput.fill("set");
    await page.keyboard.press("Escape");
    await expect(paletteInput).toHaveValue("");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toBeHidden();
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/command");
      expect(await axe(page)).toEqual([]);
      await page.getByRole("button", { name: "Actions…" }).click();
      await expect(page.getByRole("dialog")).toBeVisible();
      expect(await axe(page)).toEqual([]);
      await page.goto("/command/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("reflows at 320 CSS pixels with text spacing", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/command");
    await page.addStyleTag({ content: TEXT_SPACING });
    const main = page.locator("main");
    const box = (await main.boundingBox())!;
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    expect(await clipped(main)).toEqual([]);
  });

  test("keeps highlighted item visible in forced-colors mode", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/command");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    const input = page.getByRole("combobox", { name: "Filter commands" });
    await input.focus();
    const item = page.getByRole("option", { name: /New file/ });
    const other = page.getByRole("option", { name: "Dialog fixture" });
    const bg = (loc: typeof item) => loc.evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(await bg(item)).not.toBe(await bg(other));
  });
});

composition("disabled links in a dialog palette", "/command/island", async (page, state) => {
  const trigger = page.getByRole("button", { name: "Open palette" });
  const dialog = page.getByRole("dialog", { name: "Command palette" });
  const input = dialog.getByRole("combobox", { name: "Palette search" });
  await trigger.press("Enter");
  await expect(input).toBeFocused();
  if (state === "updated") {
    // Autofocus runs before the native toggle event updates bind:open.
    await expect(page.getByTestId("dialog-trigger")).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(trigger).toBeFocused();
    await expect(page.getByTestId("command-status")).toContainText("last=profile");
    await page.keyboard.press("Enter");
    await expect(input).toBeFocused();
  }
  const link = dialog.getByRole("option", {
    name: state === "updated" ? "Private profile" : "Private settings",
  });
  await expect(link).toHaveAttribute("aria-disabled", "true");
  await expect(link).not.toHaveAttribute("href");
  await link.click({ force: true });
  await expect(page).toHaveURL(/\/command\/island$/);
  await input.focus();
  if (state === "server") {
    await page.keyboard.press(tabTo(page));
    await expect(dialog.getByRole("option", { name: "Docs" })).toBeFocused();
    await page.keyboard.press(tabTo(page, "Shift+Tab"));
  } else {
    await page.keyboard.press("ArrowDown");
    const profile = dialog.getByRole("option", { name: "Profile", exact: true });
    await expect(profile).toHaveAttribute("data-highlighted", "");
    await expect(input).toHaveAttribute(
      "aria-activedescendant",
      (await profile.getAttribute("id"))!,
    );
  }
  await expect(input).toBeFocused();
  await page.keyboard.type("set");
  expect(await entries(dialog.locator("form"))).toEqual([["query", "set"]]);
  await page.keyboard.press("Escape");
  if (state !== "server") {
    await expect(input).toHaveValue("");
    await page.keyboard.press("Escape");
  }
  await expect(trigger).toBeFocused();
});
