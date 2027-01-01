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
async function open(page: Page, path = route) {
  await page.goto(path);
  await expect(page.locator("#lab")).toHaveAttribute("data-ready", "true");
}
test("a manual hover survives new palettes, Compare and the install link until reset", async ({
  page,
}) => {
  await open(page);
  const status = page.locator("#health");
  await expect(status).toContainText("pairs pass");
  const actions = page.locator("#roles summary").filter({ hasText: "Action states" });
  await page.locator("#compare").click();
  await page.locator("#activeMode").selectOption("dark");
  await actions.click();
  const hover = page.locator("#val-primary-hover");
  await hover.fill("#081531");
  await page.getByRole("button", { name: "Emerald", exact: true }).click();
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
  expect(model.dark["primary-hover"]).toBe("#081531");
  expect(model.light["primary-hover"]).toBeUndefined();
  expect(await codes.last().textContent()).toBe(themeCss(model));
  // A share link opened over the same block is a fragment navigation.
  await open(page, link);
  await expect(page.locator("#details")).toBeHidden();
  await page.locator(".modes [data-mode=dark]").click();
  await expect(hover).toHaveValue("#081531");
  await page.getByRole("button", { name: "Reset primary hover", exact: true }).click();
  await expect(hover).not.toHaveValue("#081531");
  await expect(status).toContainText("pairs pass");
});

test("low contrast blocks only shuffling, with keyboard recovery and undo", async ({ page }) => {
  await open(page);
  await page.locator("#val-primary").fill("#ffffff");
  await page.locator("#val-primary-foreground").fill("#ffffdd");
  await page.locator("#random").press("Enter");
  const modal = page.locator("#details");
  await expect(modal).toContainText("Shuffle kept your theme");
  await expect(modal).toContainText("light · Primary");
  await modal
    .getByRole("button", { name: "Edit Primary in light mode", exact: true })
    .first()
    .press("Enter");
  await expect(page.locator("#val-primary")).toBeFocused();
  await expect(page.locator("#val-primary")).toHaveValue("#FFFFFF");
  await page.locator("#reset").click();
  await modal.getByText("Reset theme", { exact: true }).click();
  await page.locator("#random").click();
  await expect(page.locator("#health")).toContainText("pairs pass");
  await page.locator("#undo").click();
  await expect(page.locator("#preset")).toHaveValue("blue");
  await page.locator("#undo").click();
  await expect(page.locator("#val-primary-foreground")).toHaveValue("#FFFFDD");
  await page.locator("#val-primary").fill("#123");
  await expect(page.locator("#val-primary")).toHaveAttribute("aria-invalid", "true");
  await page.locator("#val-primary").blur();
  await expect(page.locator("#val-primary")).toHaveValue("#FFFFFF");
});

test("spacing and effects apply to the real controls and dialog while the site keeps its theme", async ({
  page,
}) => {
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
  await dialog.getByText("Dark preview").click();
  await expect(ui).toHaveCSS("color-scheme", "dark");
  await expect(page.locator("html")).not.toHaveAttribute("data-theme", "dark");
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
  await modal.getByRole("button", { name: "Copy Share link" }).press("Enter");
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
  await expect(noJs.locator(current)).toHaveCSS("background-color", "rgb(243, 245, 250)");
  await noJs.close();
  const model = { ...initial(), seed: "#00785d" };
  await open(page, themeLink(model, new URL(route, baseURL).href));
  for (const mode of ["light", "dark"] as const) {
    await page.locator(".modes [data-mode=" + mode + "]").click();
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
    await page.locator(".modes [data-mode=" + mode + "]").click();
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
  }
  await page.locator("#source").click();
  const live = page.locator(".block-live:visible");
  await live.getByRole("searchbox").focus();
  await expect(live.getByRole("searchbox")).toHaveCSS("outline-style", "none");
  await expect(live.locator(".lu-input-group")).toHaveCSS("outline-width", "2px");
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
