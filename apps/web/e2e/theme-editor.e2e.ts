import { expect, test, type Page } from "@playwright/test";
import {
  initial,
  palette,
  parseThemeLink,
  themeCss,
  themeLink,
} from "@lumiose/cli/internal/ui/theme-model.ts";

const route = "/ui/theme-editor/";
const current = ".draft[data-side=left]";
const themeToggle = (page: Page) => page.getByRole("button", { name: "Dark theme", exact: true });
const advanced = (page: Page) => page.locator("#advanced > summary");

async function open(page: Page, path = route) {
  await page.goto(path);
  await expect(page.locator("#lab")).toHaveAttribute("data-ready", "true");
}
test("the base color tints both palettes and the one site switch controls the workspace on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page);
  const preview = page.locator(current);
  // WebKit can retain a layout box for a field inside the open Actions disclosure.
  await expect(page.locator("#advanced")).toHaveJSProperty("open", false);
  const primaryVisible = () =>
    page.locator("#val-primary").evaluate((field) => field.checkVisibility());
  expect(await primaryVisible()).toBe(false);
  await advanced(page).press("Tab");
  // With macOS keyboard navigation off, WebKit skips buttons and lands on Example.
  await expect(page.locator(":is(#audit, #example):focus")).toHaveCount(1);
  const source = page.getByRole("link", { name: "View source", exact: true });
  await expect(source).toBeVisible();
  await expect(source).toHaveAttribute("href", /block=workspace#source-workspace/);
  await expect(page.locator("#lab [data-mode], #activeMode, .dialog-mode")).toHaveCount(0);
  const background = () => preview.evaluate((n) => getComputedStyle(n).backgroundColor);
  const primary = () =>
    preview.evaluate((n) => getComputedStyle(n).getPropertyValue("--lu-primary"));
  const neutral = await background();
  const baseChoices = page.getByRole("group", { name: "Base color" }).getByRole("button");
  await expect(baseChoices.first()).toHaveAccessibleName("Neutral");
  await expect(baseChoices.first()).toHaveAttribute("aria-pressed", "true");
  await expect(baseChoices.nth(1)).toHaveAccessibleName("Slate");
  const blue = await primary();
  await page.getByRole("button", { name: "Sand", exact: true }).click();
  const sand = await background();
  expect(sand).not.toBe(neutral);
  expect(await primary()).toBe(blue);
  await page.getByRole("button", { name: "Emerald", exact: true }).click();
  expect(await background()).toBe(sand);
  expect(await primary()).not.toBe(blue);
  await themeToggle(page).click();
  await expect(preview).toHaveCSS("color-scheme", "dark");
  const darkSand = await background();
  await page.getByRole("button", { name: "Rose", exact: true }).click();
  expect(await background()).toBe(darkSand);
  await page.getByRole("button", { name: "Neutral", exact: true }).click();
  expect(await background()).not.toBe(darkSand);
  await page.reload();
  await expect(preview).toHaveCSS("color-scheme", "dark");
  await advanced(page).press("Enter");
  await expect(page.locator("#advanced")).toHaveJSProperty("open", true);
  expect(await primaryVisible()).toBe(true);
  await page.keyboard.press("Tab");
  await expect(page.locator("#roles summary").first()).toBeFocused();
  await expect(page.locator("#val-primary")).toHaveValue(
    palette(initial(), "dark").primary!.toUpperCase(),
  );
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    const viewport = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      available: document.documentElement.clientWidth,
    }));
    expect(viewport.content).toBeLessThanOrEqual(viewport.available);
  }
});

test("the skip link and Back preserve the draft and its history", async ({ page, baseURL }) => {
  for (const path of [route, themeLink(initial(true), new URL(route, baseURL).href)]) {
    await open(page, path);
    await page.getByRole("button", { name: "Sand", exact: true }).click();
    const note = page.locator("#note");
    const url = page.url();
    await page.getByRole("link", { name: "Skip to content" }).press("Enter");
    await expect(page).toHaveURL(/#content$/);
    await expect(note).toContainText("Updated both palettes");
    await page.goBack();
    await expect(page).toHaveURL(url);
    await expect(note).toContainText("Updated both palettes");
    await expect(page.locator("#preset")).toHaveValue("custom");
    await page.locator("#undo").click();
    await expect(page.locator("#undo")).toBeDisabled();
  }
});

test("a rejected preset shows its own contrast failure without editing the draft", async ({
  page,
}) => {
  await open(page);
  await advanced(page).press("Enter");
  const primary = page.locator("#val-primary");
  await primary.fill("#1555af");
  await expect(page.locator("#health")).toContainText("pairs pass");
  await themeToggle(page).click();
  const preset = page.locator("#preset");
  await preset.selectOption("mono");
  const dialog = page.getByRole("dialog", { name: "Monochrome wasn’t applied" });
  const failure = dialog.locator(".fail");
  await expect(failure).toContainText("light · Primary text on Primary pressed");
  await expect(failure).toContainText("3.63:1 / 4.5:1");
  await failure.getByRole("button", { name: "Edit Primary in light mode" }).press("Enter");
  await expect(primary).toBeFocused();
  await expect(primary).toHaveValue("#1555AF");
  await expect(preset).toHaveValue("blue");
  await expect(page.locator("#health")).toContainText("pairs pass");
  await page.locator("#undo").click();
  await expect(page.locator("#undo")).toBeDisabled();
});

test("presets keep unlocked shuffled spacing and pinned colours in both modes", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await open(page);
  await page.locator("#random").click();
  const density = page.locator("#setting-density");
  await expect(density).toHaveValue("Compact");
  await advanced(page).press("Enter");
  const primary = page.locator("#val-primary");
  await primary.fill("#111111");
  await themeToggle(page).click();
  await primary.fill("#eeeeee");
  await page.locator("#preset").selectOption("mono");
  await expect(page.locator("#preset")).toHaveValue("mono");
  await expect(density).toHaveValue("Compact");
  await page.locator("#export").click();
  const model = parseThemeLink(await page.locator("#details pre").nth(2).innerText());
  expect(model).toMatchObject({
    mono: true,
    density: "Compact",
    light: { primary: "#111111" },
    dark: { primary: "#eeeeee" },
  });
  expect(model.locked).not.toContain("density");
});

test("pressed Compare stays visible in forced colours", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "WebKit does not emulate forced colours");
  await page.emulateMedia({ forcedColors: "active" });
  await open(page);
  const compare = page.getByRole("button", { name: "Compare" });
  const colors = () =>
    compare.evaluate((node) => {
      const style = getComputedStyle(node);
      return [style.backgroundColor, style.color];
    });
  const released = await colors();
  await compare.press("Enter");
  await expect(compare).toHaveAttribute("aria-pressed", "true");
  const pressed = await colors();
  expect(pressed[0]).not.toBe(released[0]);
  expect(pressed[0]).not.toBe(pressed[1]);
});

test("picker glyphs and Get theme focus stay legible in both site modes", async ({ page }) => {
  await open(page);
  await page.getByLabel("Custom base color").fill("#808080");
  await page.getByLabel("Custom primary color").fill("#131347");
  for (const scheme of ["light", "dark"]) {
    if (scheme === "dark") await themeToggle(page).click();
    const plus = page.locator(".custom-color.active svg");
    await expect(plus.first()).toHaveCSS("color", "rgb(0, 0, 0)");
    await expect(plus.last()).toHaveCSS("color", "rgb(255, 255, 255)");
    await page.locator("#random").press("Tab");
    const install = page.locator("#export");
    await expect(install).toBeFocused();
    await expect(install).toHaveCSS("outline-width", "2px");
    await expect(install).toHaveCSS(
      "outline-color",
      await page.locator("#lab").evaluate((n) => getComputedStyle(n).color),
    );
  }
});

test("the release table owns its corners and selection never indents the header", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1550, height: 940 });
  await open(page);
  await page.locator("[data-tool-tab=Effects]").click();
  await page.locator("#setting-density").selectOption("Spacious");
  await page.locator("#setting-radius").fill("28");
  const app = page.locator(current).locator("[data-workspace]");
  const scroller = app.locator(".ws-main .lu-scroll-area");
  await expect(scroller).toHaveCSS("border-radius", "0px");
  const table = app.locator(".lu-table");
  expect(
    await table.evaluate(
      (n) =>
        n.querySelector("thead th")!.getBoundingClientRect().left - n.getBoundingClientRect().left,
    ),
  ).toBe(1);
  expect(
    await table
      .locator("tr[data-selected] > :first-child")
      .evaluate((n) => getComputedStyle(n, "::before").borderInlineStartWidth),
  ).toBe("3px");
  const viewport = scroller.locator("[data-viewport]");
  for (const shape of ["Round", "Squircle", "Bevel", "Scoop"]) {
    await page.locator("#setting-shape").selectOption(shape);
    await page.keyboard.press("Tab");
    await viewport.focus();
    await expect(viewport).toHaveCSS("outline-width", "2px");
    await expect(viewport).toHaveCSS(
      "border-radius",
      await table.evaluate((n) => getComputedStyle(n).borderRadius),
    );
    await expect(viewport).toHaveCSS(
      "corner-shape",
      await table.evaluate((n) => getComputedStyle(n).getPropertyValue("corner-shape")),
    );
  }
});

test("popup frames and shadow samples follow the installed theme", async ({ page }) => {
  await page.setViewportSize({ width: 1550, height: 940 });
  await page.route("https://fonts.googleapis.com/**", (request) => request.abort());
  await open(page);
  await advanced(page).click();
  await page.locator("#roles summary").filter({ hasText: "Borders" }).click();
  await page.locator("#setting-borders").selectOption("Primary");
  const app = page.locator(current).locator("[data-workspace]");
  const select = app.locator("select:visible").first();
  await expect(select).toHaveCSS("border-color", "rgb(34, 85, 219)");
  await page.locator("#val-input").fill("#441166");
  await page.locator("#setting-borders").selectOption("Bold");
  await expect(select).toHaveCSS("border-color", "rgb(68, 17, 102)");
  await page.locator("[data-tool-tab=Effects]").click();
  const size = page.locator("#setting-shadowSize");
  await page.locator("#setting-depth").selectOption("None");
  await expect(size).toBeDisabled();
  await page.locator("#setting-depth").selectOption("Soft");
  await size.fill("200");
  const sample = page.locator(".shadow-sample .lu-popover");
  await expect(sample).toHaveCSS("opacity", "1");
  await expect(sample).toHaveCSS("box-shadow", /0px 12px 42px -6px/);
  const shadow = await sample.evaluate((n) => getComputedStyle(n).boxShadow);
  if (await page.evaluate(() => CSS.supports("appearance: base-select"))) {
    await select.click();
    expect(
      await select.evaluate((n) => {
        const picker = getComputedStyle(n, "::picker(select)");
        return [picker.borderColor, picker.boxShadow];
      }),
    ).toEqual(["rgb(68, 17, 102)", shadow]);
    await page.keyboard.press("Escape");
  }
  const trigger = app.getByRole("button", { name: "All statuses" });
  await trigger.click();
  const menu = app.locator(".lu-menu:popover-open");
  await expect(menu).toHaveCSS(
    "border-color",
    await trigger.evaluate((n) => getComputedStyle(n).borderColor),
  );
  await expect(menu).toHaveCSS("box-shadow", shadow);
  await page.keyboard.press("Escape");
  await page.locator("#random").click();
  await expect(size).toHaveValue("200");
  await expect(page.locator("#setting-borders")).toHaveValue("Bold");
  await page.locator("#undo").click();
  await page.locator("#export").click();
  const model = parseThemeLink(await page.locator("#details pre").nth(2).innerText());
  expect(model).toMatchObject({ shadowSize: 200, borders: "Bold", light: { input: "#441166" } });
  expect(themeCss(model)).toContain("--lu-shadow-overlay: 0 12px 42px -6px");
});

test("a corrected contact email clears its error in both previews", async ({ page }) => {
  await open(page);
  await page.locator("#example").selectOption("States");
  await page.locator("#compare").click();
  const emails = page.locator(".samples input[type=email]");
  const message = "Enter a complete email address.";
  await expect(emails.first()).toHaveAccessibleDescription(message);
  await emails.first().fill("user@example.org");
  for (const email of await emails.all()) {
    await expect(email).toHaveValue("user@example.org");
    await expect(email).not.toHaveAttribute("aria-invalid", "true");
    await expect(email).toHaveAccessibleDescription("");
  }
  await expect(page.locator(".samples .invalid:visible")).toHaveCount(0);
  await emails.last().fill("studio@");
  await expect(emails.first()).toHaveAttribute("aria-invalid", "true");
  await expect(emails.last()).toHaveAccessibleDescription(message);
  await expect(page.locator(".samples .invalid:visible")).toHaveCount(2);
});

test("a manual hover survives new palettes, Compare and the install link until reset", async ({
  page,
}) => {
  await open(page);
  const status = page.locator("#health");
  await expect(status).toContainText("pairs pass");
  const actions = page.locator("#roles summary").filter({ hasText: "Action states" });
  await page.locator("#compare").click();
  await themeToggle(page).click();
  await advanced(page).click();
  await actions.click();
  const hover = page.locator("#val-primary-hover");
  await hover.fill("#081531");
  await page.getByRole("button", { name: "Emerald", exact: true }).click();
  await page.getByLabel("Custom base color").fill("#117033");
  await expect(hover).toHaveValue("#081531");
  await expect(status).toContainText("contrast issue");
  await page.locator("#example").selectOption("States");
  await expect(
    page.locator(".draft[data-side=right] .samples [data-variant=primary][data-state=Hover]"),
  ).toHaveCSS("background-color", "rgb(8, 21, 49)");
  await page.locator("#export").click();
  const codes = page.locator("#details pre");
  const link = await codes.nth(2).innerText();
  expect(await codes.nth(0).innerText()).toBe("pnpm create lumiose my-app --theme '" + link + "'");
  expect(await codes.nth(1).innerText()).toBe("npx lumiose ui theme '" + link + "'");
  const model = parseThemeLink(link);
  expect(model.base).toBe("#117033");
  expect(model.seed).toBe("#00785d");
  expect(model.dark["primary-hover"]).toBe("#081531");
  expect(model.light["primary-hover"]).toBeUndefined();
  expect(await codes.last().textContent()).toBe(themeCss(model));
  // A share link opened over the same block is a fragment navigation.
  await open(page, link);
  await expect(page.locator("#details")).toBeHidden();
  await page.locator("#compare").click();
  await expect(page.locator(current)).toHaveCSS("color-scheme", "dark");
  await expect(hover).toHaveValue("#081531");
  await page.getByRole("button", { name: "Reset primary hover", exact: true }).click();
  await expect(hover).not.toHaveValue("#081531");
  await expect(status).toContainText("pairs pass");
});

test("a blocked shuffle offers keyboard recovery and undo", async ({ page }) => {
  await open(page);
  await advanced(page).press("Enter");
  await page.locator("#val-primary").fill("#ffffff");
  await page.locator("#val-primary-foreground").fill("#ffffdd");
  await advanced(page).press("Enter");
  await expect(advanced(page)).toContainText("2 overrides");
  await themeToggle(page).click();
  await page.locator("#random").press("Enter");
  const modal = page.locator("#details");
  await expect(modal).toContainText("Shuffle kept your theme");
  await expect(modal).toContainText("light · Primary");
  await modal
    .getByRole("button", { name: "Edit Primary in light mode", exact: true })
    .first()
    .press("Enter");
  await expect(page.locator("#val-primary")).toBeFocused();
  await expect(themeToggle(page)).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(current)).toHaveCSS("color-scheme", "light");
  await expect(page.locator("#val-primary")).toHaveValue("#FFFFFF");
  await page.locator("#reset").click();
  await modal.getByText("Reset theme", { exact: true }).click();
  await page.locator("#random").click();
  await expect(page.locator("#health")).toContainText("pairs pass");
  await page.locator("#undo").click();
  await expect(page.locator("#preset")).toHaveValue("blue");
  await page.locator("#undo").click();
  await expect(page.locator("#val-primary-foreground")).toHaveValue("#FFFFDD");
});

test("invalid hex values explain the format and leave the last valid colour in place", async ({
  page,
}) => {
  await open(page);
  await advanced(page).press("Enter");
  const primary = page.locator("#val-primary");
  for (const value of ["#123", "#00000G", "#12345678"]) {
    await primary.fill(value);
    await expect(primary).toHaveAttribute("aria-invalid", "true");
    await expect(primary).toHaveAccessibleDescription(/six hex digits/);
    await expect(page.locator("#format-primary")).toBeVisible();
    await expect(page.locator("#undo")).toBeDisabled();
  }
  await primary.press("Tab");
  await expect(primary).toHaveValue("#2255DB");
  await expect(primary).toHaveAccessibleDescription("");
  await primary.fill("#123");
  await primary.fill("1555af");
  await expect(primary).not.toHaveAttribute("aria-invalid", "true");
  await expect(primary).toHaveAccessibleDescription("");
  await primary.press("Tab");
  await expect(primary).toHaveValue("#1555AF");
});

test("the dialog uses the site mode and the chosen spacing and effects", async ({ page }) => {
  await open(page);
  await page.locator("#example").selectOption("Feedback");
  await page.locator("[data-tool-tab=Effects]").click();
  const ui = page.locator(current);
  const button = ui.locator(".retry");
  for (const [name, height] of [
    ["Compact", 32],
    ["Default", 36],
    ["Spacious", 40],
  ] as const) {
    await page.locator("#setting-density").selectOption(name);
    await expect(button).toHaveCSS("min-height", height + "px");
  }
  await page.locator("#setting-motion").selectOption("Off");
  await page.locator("#setting-shape").selectOption("Bevel");
  await page.getByRole("button", { name: "Open dialog" }).click();
  const dialog = ui.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toHaveCSS("transition-duration", /^0s(, 0s)*$/);
  expect(
    await dialog.evaluate((el) => getComputedStyle(el, "::backdrop").backdropFilter),
  ).toContain("6px");
  await expect(dialog.getByRole("button")).toHaveCount(2);
  await expect(dialog).toHaveCSS("color-scheme", "light");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(dialog).toHaveCSS("color-scheme", "dark");
  await expect(ui).toHaveCSS("color-scheme", "dark");
  await expect(page.locator('[aria-label="Dark theme"]')).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await page.locator("#example").selectOption("Feedback");
  await page.locator("[data-tool-tab=Palette]").click();
  await page.locator("#preset").selectOption("mono");
  await expect(button).toHaveCSS("min-height", "40px");
  for (const alert of await ui.locator(".messages .lu-alert").all()) {
    expect(await alert.evaluate((el) => getComputedStyle(el).borderWidth)).toMatch(/^[12]px$/);
  }
});

test("copy announces success in the dialog and keeps its label", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          document.body.dataset.copied = text;
        },
      },
    }),
  );
  await open(page);
  await page.locator("#export").press("Enter");
  const modal = page.locator("#details");
  const copy = modal.getByRole("button", { name: "Copy Share link" });
  await copy.press("Enter");
  await expect(copy).toHaveText("Copy");
  await expect(copy).toBeFocused();
  await expect(modal.getByRole("status").filter({ hasText: "Copied to clipboard" })).toBeVisible();
  await expect(page.locator("body")).toHaveAttribute(
    "data-copied",
    await modal.locator("pre").nth(2).innerText(),
  );
});

test("Fontsource, manual copy fallback, and validated links work below a base path", async ({
  page,
}) => {
  await page.route("https://fonts.googleapis.com/**", (request) => request.abort());
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await open(page, "/lumiose" + route + "?block=writing#v1=invalid");
  await expect(page.locator("#note")).toContainText("Couldn’t open");
  await page.locator("[data-tool-tab=Type]").click();
  await page.locator("#setting-body").selectOption("Inter");
  await page.locator("#setting-heading").selectOption("Instrument Serif");
  await page.locator("#setting-code").selectOption("JetBrains Mono");
  await expect(page.locator('link[href*="fonts.googleapis.com/css2?family=Inter"]')).toHaveCount(1);
  await page.locator("#export").click();
  const modal = page.locator("#details");
  await modal.locator("summary").click();
  await expect(modal).toContainText(
    "pnpm add @fontsource-variable/inter @fontsource/instrument-serif @fontsource-variable/jetbrains-mono",
  );
  const copy = modal.getByRole("button", { name: "Copy Share link" });
  await copy.press("Enter");
  await expect(copy).toHaveText("Copy");
  await expect(modal.getByRole("status").filter({ hasText: "Copy it manually" })).toBeVisible();
  const first = await page.evaluate(() => getSelection()?.toString());
  expect(first).toContain("/lumiose/ui/theme-editor/?block=writing#v1=");
  expect(parseThemeLink(first!).heading).toBe("Instrument Serif");
  await page.keyboard.press("Escape");
  await page.locator("#setting-heading").selectOption("Follow body");
  await page.locator("#export").click();
  expect(await modal.locator("pre").nth(2).textContent()).not.toBe(first);
  await expect(modal).not.toContainText("@fontsource/instrument-serif");
});

test("the component page, working source and editor link to the same block", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  );
  await page.goto("/lumiose/ui/splitter/");
  await page
    .getByRole("navigation", { name: "Related blocks" })
    .getByRole("link", { name: /Release workspace/ })
    .click();
  await expect(page).toHaveURL(/\/lumiose\/ui\/blocks\/\?block=workspace/);
  const active = page.locator("[data-example=workspace]");
  await active.locator("summary.block-summary, .block-setup > summary").press("Enter");
  const source = active.locator(".block-file").filter({ hasText: "src/components/workspace.tsx" });
  await source.getByRole("button").press("Enter");
  expect(await page.evaluate(() => getSelection()?.toString())).toContain(
    'from "./ui/splitter.tsx"',
  );
  await active.getByRole("link", { name: /Open in theme editor/ }).click();
  await expect(page.locator("#lab")).toHaveAttribute("data-ready", "true");
  await page.locator("#example").selectOption("team");
  await page.locator("#source").click();
  await expect(page.locator("[data-team]")).toBeVisible();
  await expect(page.locator("#source-team")).toHaveAttribute("open", "");
  await page
    .locator("[data-example=team]")
    .getByRole("link", { name: /Open in theme editor/ })
    .click();
  await expect(page.locator("#example")).toHaveValue("team");
});

test("preview and CSS agree on the default tokens before and after script startup", async ({
  browser,
  page,
  baseURL,
}) => {
  const noJs = await browser.newPage({ javaScriptEnabled: false, baseURL });
  await noJs.goto(route);
  await expect(noJs.locator("[data-workspace]").first()).toBeVisible();
  await expect(noJs.locator(current)).toHaveCSS("background-color", "rgb(245, 245, 245)");
  await noJs.close();
  const model = { ...initial(), seed: "#00785d" };
  await open(page, themeLink(model, new URL(route, baseURL).href));
  for (const mode of ["light", "dark"] as const) {
    if (mode === "dark") await themeToggle(page).click();
    const colors = palette(model, mode);
    const css = await page.locator(current).evaluate(
      (el, keys) =>
        Object.fromEntries(
          keys.map((k) => [
            k,
            getComputedStyle(el)
              .getPropertyValue("--lu-" + k)
              .trim(),
          ]),
        ),
      Object.keys(colors),
    );
    expect(css).toEqual(colors);
  }
});

test("one rounded frame encloses the command search and highlights, and pickers follow the radius", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1550, height: 940 });
  await open(page);
  const preview = page.locator(current);
  const app = preview.locator("[data-workspace]");
  await app.locator("[data-jump]").press("Enter");
  const panel = app.locator(".lu-command [popover]");
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCSS("border-radius", "10px");
  await expect(panel).toHaveCSS("outline-width", "2px");
  await expect(panel.locator("input")).toHaveCSS("outline-style", "none");
  await expect(panel.getByRole("option").first()).toHaveCSS("border-radius", "0px");
  await page.keyboard.press("Escape");
  const select = app.locator("select:visible").first();
  if (await page.evaluate(() => CSS.supports("appearance: base-select"))) {
    await select.click();
    await expect(select).toHaveCSS("border-radius", "10px");
    expect(await select.evaluate((n) => getComputedStyle(n, "::picker(select)").borderRadius)).toBe(
      "10px",
    );
    await page.keyboard.press("Escape");
  }
  await page.locator("#example").selectOption("team");
  for (const [preset, radius, gap] of [
    ["blue", "10px", "4px"],
    ["mono", "0px", "-1px"],
  ] as const) {
    await page.locator("#preset").selectOption(preset);
    await preview.locator("[data-invite]").click();
    await preview.getByRole("button", { name: "Show contacts" }).click();
    const picker = preview.locator("[data-team] .lu-combobox [popover]");
    await expect(picker).toBeVisible();
    await expect(picker).toHaveCSS("border-radius", radius);
    await expect(picker).toHaveCSS(
      "border-color",
      await preview
        .getByRole("combobox", { name: "Contact", exact: true })
        .evaluate((n) => getComputedStyle(n).borderColor),
    );
    await expect(picker).toHaveCSS("--lu-side-offset", gap);
    await page.keyboard.press("Escape");
    await page.keyboard.press("Escape");
  }
});

test("shell selects use the UI theme and the preview owns its focus rings", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 980 });
  await open(page);
  const shell = page.locator("#tools select, #example");
  expect(await shell.count()).toBeGreaterThan(7);
  for (const select of await shell.all()) {
    await expect(select).toHaveClass(/\blu-select\b/);
    await expect(select).toHaveCSS("padding-inline-start", "12px");
    await expect(select).toHaveCSS("padding-block-start", "8px");
  }
  await page.locator("[data-tool-tab=Effects]").click();
  await page.locator("#setting-radius").fill("20");
  const app = page.locator(current).locator("[data-workspace]");
  const group = app.locator(".lu-input-group");
  const search = group.locator('input[type="search"]');
  const save = app.getByRole("button", { name: "Save changes" });
  for (const mode of ["light", "dark"]) {
    if (mode === "dark") await themeToggle(page).click();
    await page.keyboard.press("Tab");
    await search.focus();
    await expect(search).toHaveCSS("outline-style", "none");
    await expect(group).toHaveCSS("border-radius", "10px");
    await expect(group).toHaveCSS("outline-width", "2px");
    await expect(group).toHaveCSS("outline-offset", "-1px");
    const ring = await group.evaluate((node) => getComputedStyle(node).outlineColor);
    await save.focus();
    await expect(save).toHaveCSS("outline-color", ring);
    await expect(save).toHaveCSS("outline-offset", "2px");
    await expect(group).toHaveCSS("outline-style", "none");
    const release = app.locator("tr[data-selected] .ws-release");
    await release.focus();
    await expect(release).toHaveCSS("outline-color", ring);
    await expect(release).toHaveCSS("outline-width", "2px");
    await expect(release).toHaveCSS("outline-offset", "2px");
  }
  await page.locator("#source").click();
  // The unenhanced gallery initially exposes every block, including two search fields.
  const live = page.locator("#blocks[data-ready] .block-live:visible");
  await live.getByRole("searchbox").focus();
  await expect(live.getByRole("searchbox")).toHaveCSS("outline-style", "none");
  await expect(live.locator(".lu-input-group")).toHaveCSS("outline-width", "2px");
  const release = live.locator("tr[data-selected] .ws-release");
  await page.keyboard.press("Tab");
  await release.focus();
  await expect(release).toHaveCSS("outline-width", "2px");
  await expect(release).toHaveCSS("outline-offset", "2px");
});

for (const motion of ["Off", "Expressive"]) {
  test(`drawers recover focus after Escape, quick reopen and swipe with ${motion} motion`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await open(page);
    await page.locator("[data-tool-tab=Effects]").click();
    await page.locator("#setting-motion").selectOption(motion);
    if (motion === "Expressive") await page.locator("#setting-speed").fill("50");
    await page.locator("#setting-blur").fill("0");
    const app = page.locator(current).locator("[data-workspace]");
    const trigger = app.getByRole("button", { name: "Open details" });
    const drawer = app.locator('[data-drawer="details"]');
    await trigger.press("Enter");
    await expect(drawer).toHaveAttribute("open", "");
    const backdrop = await drawer.evaluate(
      (el) => getComputedStyle(el, "::backdrop").backdropFilter,
    );
    expect(["none", "blur(0px)"]).toContain(backdrop);
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await trigger.press("Enter");
    await expect(drawer).toHaveAttribute("open", "");
    await drawer.evaluate(async (el) => {
      await Promise.all(el.getAnimations().map((animation) => animation.finished));
    });
    const box = (await drawer.getByRole("heading", { name: "Release details" }).boundingBox())!;
    await page.mouse.move(box.x + 10, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 220, box.y + box.height / 2, { steps: 10 });
    await page.mouse.up();
    await expect(drawer).toBeHidden();
    await expect(trigger).toBeFocused();
    await trigger.press("Enter");
    await expect(drawer).toHaveAttribute("open", "");
    await drawer.evaluate((node) => node.remove());
    await page.locator("#panel").click();
    await expect(page.locator("#tools")).toBeHidden();
  });
}
