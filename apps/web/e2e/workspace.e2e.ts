import { expect, test, type Locator } from "@playwright/test";

const gallery = "/ui/blocks/?block=workspace";
const workspace = "[data-workspace]:visible";
const button = (root: Locator, name: string | RegExp) => root.getByRole("button", { name });

test("release workspace keeps project, selection and edits across resizes and independent collapses", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1600, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(gallery);
  const app = page.locator(workspace);
  const nav = button(app, "Toggle navigation");
  const details = button(app, "Toggle details");
  const handle = app.getByRole("separator", { name: "Resize navigation" });
  const title = app.getByRole("textbox", { name: "Release title" });
  const search = app.getByRole("searchbox", { name: "Search releases" });

  await button(app, "Studio").click();
  await search.fill("arch");
  await button(app, /The Crossing/).click();
  await title.fill("The Crossing Live");
  await handle.press("ArrowRight");
  await expect(handle).toHaveAttribute("aria-valuenow", "23");
  await nav.click();
  await expect(app.getByRole("navigation", { name: "Release library" })).toHaveCount(0);
  await expect(title).toHaveValue("The Crossing Live");
  await details.click();
  await expect(title).toHaveCount(0);
  await expect(search).toHaveValue("arch");
  await nav.click();
  await expect(handle).toHaveAttribute("aria-valuenow", "23");
  await expect(button(app, "Studio")).toHaveAttribute("aria-current", "page");
  await details.click();
  await expect(title).toHaveValue("The Crossing Live");

  // A change in the space available to the app can happen on a wide screen too.
  await app.evaluate((el) => {
    el.style.inlineSize = "390px";
  });
  await button(app, "Open details").click();
  await expect(title).toHaveValue("The Crossing Live");
  await button(app, "Cancel").click();
  await app.evaluate((el) => el.style.removeProperty("inline-size"));
  await expect(title).toHaveValue("The Crossing");
  await expect(search).toHaveValue("arch");
  await expect(handle).toHaveAttribute("aria-valuenow", "23");
  await title.fill("  ");
  await button(app, "Save changes").click();
  await expect(title).toHaveAttribute("aria-invalid", "true");
  await title.fill("The Crossing Live");
  await button(app, "Save changes").click();
  await expect(button(app, /The Crossing Live/)).toHaveAttribute("aria-pressed", "true");

  await search.press("Control+k");
  const command = app.getByRole("combobox", { name: "Find a release" });
  await command.fill("Glass Houses");
  await command.press("Enter");
  await expect(title).toHaveValue("Glass Houses");
  await expect(search).toHaveValue("");
  await button(app, "Filter by status").click();
  await app.getByRole("menuitemradio", { name: "Draft" }).click();
  await expect(button(app, /Glass Houses/)).toHaveCount(0);
  await search.fill("no matches");
  await button(app, "Clear filters").click();
  await expect(button(app, /Glass Houses/)).toBeVisible();
});

test.describe("narrow release workspace", () => {
  test.use({ hasTouch: true, reducedMotion: "reduce", colorScheme: "dark" });

  test("drawers return focus on Escape and close, and keep a draft at 320 and 390 px", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/lumiose" + gallery);
    const app = page.locator(workspace);
    const navigation = button(app, "Open navigation");
    const details = button(app, "Open details");
    const dialog = app.getByRole("dialog");
    await expect(app.getByRole("separator", { name: /Resize/ })).toHaveCount(0);
    await expect(button(app, "Toggle navigation")).toHaveCount(0);
    await navigation.press("Enter");
    await expect(dialog).toHaveAccessibleName("Navigation");
    await page.keyboard.press("Escape");
    await expect(navigation).toBeFocused();
    await navigation.tap();
    await button(dialog, "Singles").tap();
    await button(app, /Half Light/).tap();
    await expect(dialog).toHaveAccessibleName("Release details");
    await dialog.getByLabel("Release title").fill("Half Light II");
    await button(dialog, "Close details").tap();
    await expect(button(app, /Half Light/)).toBeFocused();
    await expect(app.getByRole("textbox", { name: "Release title" })).toHaveCount(0);
    expect(await app.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.setViewportSize({ width: 390, height: 800 });
    await details.press("Enter");
    await expect(dialog.getByLabel("Release title")).toHaveValue("Half Light II");
    await button(dialog, "Save changes").tap();
    await expect(details).toBeFocused();
    await expect(button(app, /Half Light II/)).toBeVisible();
    expect(await page.locator("html").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
  });
});

test("Compare shares catalogue edits and selections while drawers and keyboard focus stay local", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 980 });
  await page.emulateMedia({ reducedMotion: "reduce", forcedColors: "active" });
  await page.goto("/ui/theme-editor/?block=workspace");
  await expect(page.locator("#lab")).toHaveAttribute("data-ready", "true");
  await page.locator("button#compare").click();
  const apps = page.locator(workspace);
  await expect(apps).toHaveCount(2);
  const [light, dark] = [apps.first(), apps.last()];
  const ids = await apps.locator("[id]").evaluateAll((nodes) => nodes.map((node) => node.id));
  expect(new Set(ids).size).toBe(ids.length);
  await light.getByRole("searchbox").fill("Mira");
  await expect(dark.getByRole("searchbox")).toHaveValue("Mira");
  const controls = page.getByRole("button", { name: "Toggle theme controls" });
  await controls.click();
  await expect(controls).toHaveAttribute("aria-expanded", "false");
  await button(light, /Tidal Pool/).click();
  const dialog = light.getByRole("dialog");
  await dialog.getByLabel("Release title").fill("Tidal Pool Live");
  await expect(dialog.getByLabel("Release title")).toBeFocused();
  await expect(dark.locator("dialog[open]")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await expect(button(dark, /Tidal Pool/)).toHaveAttribute("aria-pressed", "true");
  await button(dark, "Open details").click();
  await expect(dark.getByRole("dialog").getByLabel("Release title")).toHaveValue("Tidal Pool Live");
  await button(dark, "Save changes").click();
  await expect(button(light, /Tidal Pool Live/)).toBeVisible();
  await expect(controls).toHaveAttribute("aria-expanded", "false");
});

test("RTL splitter follows pointer and keyboard direction", async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 960 });
  await page.goto(gallery);
  const app = page.locator(workspace);
  await app.evaluate((el) => {
    el.setAttribute("dir", "rtl");
  });
  const handle = app.getByRole("separator", { name: "Resize navigation" });
  await handle.press("ArrowLeft");
  await expect(handle).toHaveAttribute("aria-valuenow", "23");
  // The keyboard resize updates ARIA immediately, but the handle moves with the panels.
  await handle.evaluate(async (node) => {
    const transitions = node
      .parentElement!.getAnimations({ subtree: true })
      .filter(
        (animation) =>
          animation instanceof CSSTransition && animation.transitionProperty === "flex-grow",
      );
    await Promise.all(transitions.map((animation) => animation.finished));
  });
  await handle.scrollIntoViewIfNeeded();
  const box = (await handle.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect(handle).toHaveAttribute("data-dragging", "");
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2);
  await page.mouse.up();
  expect(Number(await handle.getAttribute("aria-valuenow"))).toBeLessThan(23);
});
