// The /ui section (TASK-387, TASK-614): @lumiose/ui's docs from packages/ui/docs, with live demos on
// the default theme. The index is a gallery of every component, live, each cell linking to its page;
// a component page shows its preview, then its usage beside its props in Anatomy. Each live example switches
// between its preview and its code, and an "On this page" nav lists the examples and the sections
// (TASK-672). Server-rendered demos work without JavaScript, island demos hydrate, the site's theme
// toggle drives them, the site's styles stay out of them, and the old /docs/ui URLs redirect.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";

/**
 * Every component page, from the Components section of the UI's llms.txt (`[Dialog](dialog.md)`),
 * so a new component is checked without an edit here.
 */
const COMPONENTS = [
  ...readFileSync(join(import.meta.dirname, "../../../packages/ui/docs/llms.txt"), "utf8")
    .split("\n## Components\n")[1]!
    .matchAll(/^- \[([^\]]+)\]\(([^)]+)\.md\)/gm),
].map(([, name, path]) => ({ name: name!, path: path! }));

/** A demo's preview: the page's first one at the top, or an example's by id (`tabs-2`). */
function preview(page: Page, id?: string) {
  return page.locator(id === undefined ? ".hero .preview" : `#demo-${id} .preview`);
}

/** A cell of the gallery, by its component's name. */
function cell(page: Page, name: string) {
  return page
    .getByRole("list", { name: "Components" })
    .getByRole("listitem")
    .filter({ has: page.getByRole("link", { name, exact: true }) });
}

test("the UI section opens on a gallery of every component, each cell linking to its page", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "UI" }).click();
  await expect(page).toHaveURL(/\/ui\/$/);
  await expect(page).toHaveTitle("Lumiose UI: accessible components on native HTML");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Components");
  expect(COMPONENTS.length).toBeGreaterThan(30);
  const cells = page.getByRole("list", { name: "Components" }).getByRole("listitem");
  // One cell per component, in the docs' order, each titled at the top above its live demo.
  await expect(cells.locator(".card-head")).toHaveText([
    ...COMPONENTS.map(({ name }) => `${name}→`),
    "Empty→",
  ]);
  await expect(cell(page, "Empty").locator(".card-head")).toHaveAttribute(
    "href",
    "/ui/themed-components/#empty",
  );
  const firstHead = (await cells.first().locator(".card-head").boundingBox())!;
  const firstLive = (await cells.first().locator(".live").boundingBox())!;
  expect(firstHead.y).toBeLessThan(firstLive.y);
  for (const { name, path } of COMPONENTS) {
    const item = cell(page, name);
    await expect(item.locator(".preview")).not.toBeEmpty();
    await expect(item.getByRole("link", { name, exact: true })).toHaveAttribute(
      "href",
      `/ui/${path}/`,
    );
  }
  // No component renders twice: ids stay unique on the page.
  const ids = await page.locator("[id]").evaluateAll((all) => all.map((element) => element.id));
  expect(ids.filter((id, at) => ids.indexOf(id) !== at)).toEqual([]);
  // The introduction follows the gallery, and the guides are a click away.
  await expect(page.getByRole("heading", { level: 2, name: "UI components" })).toBeVisible();
  const guides = page.getByRole("navigation", { name: "UI guides" });
  await expect(guides.getByRole("link", { name: "Introduction" })).toHaveAttribute(
    "href",
    "#introduction",
  );
  for (const name of ["Installation", "Theming"]) {
    await page.goto("/ui");
    await guides.getByRole("link", { name }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  }
  await page.goto("/ui");
  await cell(page, "Dialog").getByRole("link", { name: "Dialog" }).click();
  await expect(page).toHaveURL(/\/ui\/dialog\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Dialog");
  // Back to the gallery from the section's navigation.
  await page
    .getByRole("navigation", { name: "UI" })
    .getByRole("link", { name: "All components" })
    .click();
  await expect(page).toHaveURL(/\/ui\/$/);
});

test("the docs navigation follows the mobile disclosure without JavaScript", async ({
  browser,
}) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  try {
    await page.goto("/ui/angle-slider/");
    const navigation = page.getByRole("navigation", { name: "UI", exact: true });
    const menu = page.getByText("Menu", { exact: true }).and(page.locator("summary"));
    await expect(navigation).toHaveCount(0);
    await menu.press("Enter");
    await expect(navigation.getByRole("link", { name: "All components" })).toBeVisible();
    await menu.press("Enter");
    await expect(navigation).toHaveCount(0);
    await page.setViewportSize({ width: 1280, height: 840 });
    await expect(menu).toBeHidden();
    await expect(navigation).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(navigation).toHaveCount(0);
  } finally {
    await page.close();
  }
});

test("the gallery launches the editor separately from its guides", async ({ page }) => {
  await page.goto("/ui/");
  const launch = page.getByRole("link", { name: "Open theme editor", exact: true });
  await expect(launch).toBeInViewport();
  await expect(launch).toHaveAttribute("href", "/ui/theme-editor/");
  const guides = page.getByRole("navigation", { name: "UI guides" });
  await expect(guides.getByRole("link", { name: "Theme editor" })).toHaveCount(0);
  await launch.press("Enter");
  await expect(page).toHaveURL(/\/ui\/theme-editor\/$/);
  await expect(page.locator("#lab")).toHaveAttribute("data-ready", "true");
});

for (const width of [1024, 390]) {
  test(`Theme editor follows UI in the main navigation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/lumiose/ui/button/");
    const nav = page.getByRole("banner").getByRole("navigation", { name: "Main" });
    const menu = nav.getByRole("button", { name: "Menu" });
    const ui = nav.getByRole("link", { name: "UI", exact: true });
    const editor = nav.getByRole("link", { name: "Theme editor", exact: true });
    const current = nav.locator('[aria-current="page"]');
    await expect(current).toHaveText(["UI"]);
    if (width === 390) {
      await expect(editor).toBeHidden();
      await menu.press("Enter");
      await expect(editor).toBeInViewport();
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
      await menu.press("Enter");
    }
    await expect(editor).toHaveAttribute("href", "/lumiose/ui/theme-editor/");
    await ui.press("Tab");
    await expect(editor).toBeFocused();
    await expect(editor).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/lumiose\/ui\/theme-editor\/$/);
    await expect(current).toHaveText(["Theme editor"]);
    if (width === 390) await menu.click();
    await expect(editor).toBeInViewport();
    await expect(ui).not.toHaveAttribute("aria-current");
  });
}

test("Context Menu names both trigger areas and returns focus after keyboard use", async ({
  page,
}) => {
  await page.goto("/ui/context-menu/");
  const file = preview(page).getByRole("group", { name: "report.pdf" });
  await file.press("Shift+F10");
  const actions = page.getByRole("menu", { name: "File actions" });
  await expect(actions.getByRole("menuitem", { name: "Rename" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(file).toBeFocused();

  const gallery = preview(page, "context-menu-2").getByRole("group", { name: "Gallery" });
  await expect(gallery).toHaveAttribute("tabindex", "0");
  await gallery.click({ button: "right" });
  await expect(page.getByRole("menu", { name: "View options" })).toBeVisible();
  await expect(actions).toBeHidden();
});

test("Angle Slider centres the ring and dial in the gallery and docs", async ({ page }) => {
  for (const path of ["/ui/", "/ui/angle-slider/"]) {
    await page.goto(path);
    const controls = page.locator(".preview lu-angle-slider [data-control]");
    await expect(controls).toHaveCount(path === "/ui/" ? 1 : 3);
    await page.evaluate(() => document.fonts.ready);
    for (const width of [1280, 390]) {
      await page.setViewportSize({ width, height: 840 });
      const offsets = await controls.evaluateAll((elements) =>
        elements.map((element) => {
          const stage = element.closest(".preview")!.getBoundingClientRect();
          const control = element.getBoundingClientRect();
          return Math.abs(control.x + control.width / 2 - (stage.x + stage.width / 2));
        }),
      );
      expect(Math.max(...offsets)).toBeLessThan(1);
    }
    const ring = controls.first();
    const thumb = ring.getByRole("slider", { name: "Rotation" });
    await expect(page.locator('[data-demo="angle-slider-1"] input')).toHaveCount(0);
    await expect(ring.locator("output")).toHaveText("135°");
    expect(await ring.evaluate((el) => getComputedStyle(el, "::before").backgroundImage)).toContain(
      "conic-gradient",
    );
    await thumb.press("ArrowRight");
    await expect(ring.locator("output")).toHaveText("140°");
    await expect(ring).toHaveCSS("outline-style", "solid");
    const box = (await ring.boundingBox())!;
    await ring.click({ position: { x: box.width - 8, y: box.height / 2 } });
    await expect(thumb).toHaveAttribute("aria-valuenow", "90");
    await expect(ring.locator("output")).toHaveText("90°");
  }

  const custom = preview(page, "angle-slider-2");
  await custom.getByRole("slider", { name: "Hue" }).press("Home");
  await expect(custom.locator("output")).toHaveText("0°");
  await expect(custom.getByText("Hue", { exact: true })).toBeVisible();
  const dial = preview(page, "angle-slider-3").locator('[data-variant="dial"]');
  await dial.getByRole("slider", { name: "Gradient angle" }).press("ArrowLeft");
  await expect(dial.locator("input")).toHaveValue("120");
});

test("the gallery's demos are live", async ({ page }) => {
  await page.goto("/ui");
  // A server-rendered demo: the native dialog opens from its cell.
  await cell(page, "Dialog").getByRole("button", { name: "Delete project…" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Delete project?" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  // A custom element: the tabs switch panels.
  const tabs = cell(page, "Tabs");
  await tabs.getByRole("tab", { name: "Password" }).click();
  await expect(tabs.getByRole("tab", { name: "Password" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  // An island: it hydrates when its cell scrolls into view, and its signal follows the click.
  const button = cell(page, "Button").getByRole("button", { name: "Save" });
  await button.scrollIntoViewIfNeeded();
  await expect(async () => {
    await button.click();
    await expect(cell(page, "Button").getByRole("button", { name: "Saving…" })).toBeVisible({
      timeout: 1000,
    });
  }).toPass();
  const toggle = cell(page, "Switch").getByRole("switch");
  const checked = await toggle.isChecked();
  await toggle.click();
  expect(await toggle.isChecked()).toBe(!checked);
});

test("the gallery filters by category and text, and keeps menu hover text readable", async ({
  page,
}) => {
  await page.goto("/ui");
  await expect(page.locator(".bar[data-ready]")).toBeAttached();
  const visibleCells = () =>
    page.getByRole("list", { name: "Components" }).locator("> li:not([hidden])");
  expect(await visibleCells().count()).toBe(COMPONENTS.length + 1);

  await page.getByRole("button", { name: /Overlays & Menus/ }).click();
  expect(await visibleCells().count()).toBeLessThan(COMPONENTS.length);
  await expect(cell(page, "Menu")).toBeVisible();
  await expect(cell(page, "Button")).toBeHidden();

  // Menu link item keeps contrasting text when highlighted on hover.
  await cell(page, "Menu").getByRole("button", { name: "Project" }).click();
  const item = page.getByRole("menuitem", { name: "Settings" });
  await expect(item).toBeVisible();
  await item.hover();
  const colors = await item.evaluate((element) => {
    const style = getComputedStyle(element);
    return { bg: style.backgroundColor, fg: style.color };
  });
  expect(colors.bg).not.toBe(colors.fg);
  await page.keyboard.press("Escape");

  // Text filter narrows further and resets.
  await page.getByRole("button", { name: /^All / }).click();
  await page.getByRole("searchbox", { name: "Filter components" }).fill("radio group");
  expect(await visibleCells().count()).toBe(1);
  await expect(cell(page, "Radio Group")).toBeVisible();
});

test("a component page shows the preview first, then usage beside the props", async ({ page }) => {
  for (const { name, path } of COMPONENTS) {
    await page.goto(`/ui/${path}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
    await expect(page).toHaveTitle(`${name} · Lumiose UI`);
    await expect(
      page.getByRole("navigation", { name: "UI" }).locator('a[aria-current="page"]'),
    ).toHaveText(name);
    // Every example comes before Anatomy. The full API follows Related.
    await expect(preview(page)).not.toBeEmpty();
    const usage = page.locator(".two .usage");
    const themed = existsSync(
      join(import.meta.dirname, "../../../packages/ui/themed", path + ".tsx"),
    );
    await expect(usage.locator("pre code")).toContainText(
      themed ? `from "#/components/ui/${path}.tsx"` : 'from "@lumiose/ui"',
    );
    const props = page.locator(".two .props");
    await expect(props.getByRole("heading", { level: 2 })).toContainText("Props");
    expect(await props.getByRole("row").count()).toBeGreaterThan(1);
    await expect(props.getByRole("link", { name: "Every part and prop" })).toHaveAttribute(
      "href",
      "#api",
    );
    const tops = await page
      .locator("#examples, .hero, #anatomy, .two, #headless, #related, #api")
      .evaluateAll((all) => all.map((element) => element.getBoundingClientRect().top));
    expect(tops, name).toEqual(tops.toSorted((a, b) => a - b));
    expect(tops.length, name).toBe(7);
    await expect(page.locator("#live")).toHaveCount(1);
    for (const demo of await page.locator("figure.example").all()) {
      await expect(demo.locator("pre code")).toContainText("export function");
      await expect(demo.locator(".preview *").first()).toBeAttached();
      expect((await demo.boundingBox())!.y).toBeLessThan(tops[2]!);
    }
  }
});

test("usage and props sit side by side in a wide body and stack beside the rail or on a phone", async ({
  page,
}) => {
  const boxes = async () => {
    const usage = (await page.locator(".two .usage").boundingBox())!;
    const props = (await page.locator(".two .props").boundingBox())!;
    return { usage, props };
  };
  await page.setViewportSize({ width: 1180, height: 900 });
  await page.goto("/ui/tabs");
  const wide = await boxes();
  expect(wide.props.x).toBeGreaterThan(wide.usage.x + wide.usage.width);
  expect(Math.abs(wide.props.y - wide.usage.y)).toBeLessThan(4);
  // From 1280 px the "On this page" rail takes its share of the width: the props go below.
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    const narrow = await boxes();
    expect(narrow.props.y, `${width}`).toBeGreaterThan(narrow.usage.y + narrow.usage.height);
  }
});

test("each live example switches between its preview and its code, with the keyboard too", async ({
  page,
}) => {
  await page.goto("/ui/dialog");
  for (const example of [page.locator("#live"), page.locator("#demo-dialog-2")]) {
    const views = example.getByRole("tablist");
    await expect(views).toHaveAccessibleName(/ example$/);
    const previewTab = views.getByRole("tab", { name: "Preview" });
    const codeTab = views.getByRole("tab", { name: "Code" });
    // The preview first; the code one arrow key away, and back.
    await expect(previewTab).toHaveAttribute("aria-selected", "true");
    await expect(example.locator(".preview")).toBeVisible();
    await expect(example.locator("pre")).toBeHidden();
    await previewTab.focus();
    await page.keyboard.press("ArrowRight");
    await expect(codeTab).toBeFocused();
    await expect(codeTab).toHaveAttribute("aria-selected", "true");
    await expect(example.getByRole("tabpanel", { name: "Code" })).toBeVisible();
    await expect(example.locator("pre code")).toContainText("export function");
    await expect(example.locator(".preview")).toBeHidden();
    await page.keyboard.press("ArrowLeft");
    await expect(previewTab).toHaveAttribute("aria-selected", "true");
    await expect(example.getByRole("tabpanel", { name: "Preview" })).toBeVisible();
    // A click works as well; the copy button, in the bar, copies in either view.
    await codeTab.click();
    await expect(example.locator("pre")).toBeVisible();
    await expect(example.getByRole("button", { name: /^Copy code: / })).toBeVisible();
    await previewTab.click();
  }
  // The first demo shows the copy-in import, even though the site runs the workspace copy.
  await expect(page.locator("#live pre code")).toContainText("#/components/ui/dialog.tsx");
});

test("without JavaScript an example shows its preview and then its code", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/ui/dialog");
  const example = page.locator("#demo-dialog-2");
  await expect(example.locator(".preview")).toBeVisible();
  await expect(example.locator("pre code")).toBeVisible();
  await expect(example.getByRole("tab", { name: "Code" })).toBeHidden();
  const sheet = (await example.locator(".preview").boundingBox())!;
  const code = (await example.locator("pre").boundingBox())!;
  expect(code.y).toBeGreaterThanOrEqual(sheet.y + sheet.height);
  await context.close();
});

test("the On this page nav lists the examples and sections, stays in view, and folds on a phone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ui/dialog");
  const nav = page.getByRole("navigation", { name: "On this page" });
  const examples = nav.getByRole("group", { name: "Examples" }).getByRole("link");
  await expect(examples).toHaveText(["Delete project", "Edit profile"]);
  await expect(examples.first()).toHaveAttribute("href", "#live");
  await expect(examples.nth(1)).toHaveAttribute("href", "#demo-dialog-2");
  const sections = nav.getByRole("group", { name: "Sections" }).getByRole("link");
  const headings = await page
    .locator(".prose > .chunk h2[id]")
    .evaluateAll((all) => all.map((heading) => `#${heading.id}`));
  expect(await sections.evaluateAll((all) => all.map((link) => link.getAttribute("href")))).toEqual(
    headings,
  );
  // A rail beside the article, in view after a long scroll, marking the section being read.
  await expect(nav.getByRole("link", { name: "Anatomy" })).toBeVisible();
  const article = (await page.locator("article.component .body").boundingBox())!;
  const rail = (await nav.boundingBox())!;
  expect(rail.x).toBeGreaterThanOrEqual(article.x + article.width);
  await nav.getByRole("link", { name: "Headless" }).click();
  await expect(page).toHaveURL(/#headless$/);
  await expect(nav.getByRole("link", { name: "Headless" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  const after = (await nav.boundingBox())!;
  expect(after.y).toBeGreaterThanOrEqual(0);
  expect(after.y).toBeLessThan(200);
  await nav.getByRole("link", { name: "Edit profile" }).click();
  await expect(nav.getByRole("link", { name: "Edit profile" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  // A phone: a closed disclosure after the head, which a followed link closes.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ui/dialog");
  const summary = nav.locator("summary");
  await expect(summary).toBeVisible();
  await expect(nav.getByRole("link", { name: "Anatomy" })).toBeHidden();
  const head = (await page.locator("article.component .head").boundingBox())!;
  expect((await summary.boundingBox())!.y).toBeGreaterThan(head.y + head.height - 1);
  await summary.click();
  await nav.getByRole("link", { name: "API" }).click();
  await expect(page).toHaveURL(/#api$/);
  await expect(nav.getByRole("link", { name: "API" })).toBeHidden();
});

test("server-rendered demos work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/ui/dialog");
  await preview(page).getByRole("button", { name: "Delete project…" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Delete project?" });
  await expect(dialog).toBeVisible();
  // In a page without JavaScript, Playwright's stability check never settles on a button in a
  // modal dialog, though a click lands: click it once it shows.
  const cancel = dialog.getByRole("button", { name: "Cancel" });
  await expect(cancel).toBeVisible();
  await cancel.click({ force: true });
  await expect(dialog).toBeHidden();
  await page.goto("/ui/popover");
  await preview(page).getByRole("button", { name: "Notifications" }).click();
  await expect(page.getByRole("dialog", { name: "Notifications" }).first()).toBeVisible();
  await page.goto("/ui/menu");
  await preview(page).getByRole("button", { name: "Project" }).click();
  await expect(page.getByRole("menu").first()).toBeVisible();
  await context.close();
});

for (const javaScriptEnabled of [false, true]) {
  test.describe(`composition examples with JavaScript ${javaScriptEnabled ? "on" : "off"}`, () => {
    test.use({ javaScriptEnabled });
    test("keeps the summary and both links usable", async ({ page }) => {
      await page.goto("/ui/accordion/");
      const heading = preview(page, "accordion-3").locator("summary > h2");
      await expect(heading).toHaveText("Delivery options");
      await heading.click();
      await expect(preview(page, "accordion-3").locator("details")).not.toHaveAttribute("open", "");

      for (const [part, destination] of [
        ["tooltip", "/ui/composition/"],
        ["preview-card", "/docs/reference/router/"],
      ] as const) {
        await page.goto(`/ui/${part}/`);
        const demo = preview(page, `${part}-2`);
        const link = demo.getByRole("link");
        await expect(link).toHaveAttribute("href", destination);
        await expect(demo.locator("button")).toHaveCount(0);
        if (javaScriptEnabled) {
          await link.hover();
          await expect(demo.locator("[popover]")).toBeVisible();
        }
        await link.click();
        await expect(page).toHaveURL(destination);
      }
    });
  });
}

test("island demos hydrate, and their signals follow the components", async ({ page }) => {
  await page.goto("/ui/switch");
  const airplane = preview(page, "switch-2");
  await airplane.getByRole("switch").click();
  await expect(airplane.getByText("Radios off.")).toBeVisible();

  await page.goto("/ui/dialog");
  const edit = preview(page, "dialog-2");
  await edit.getByRole("button", { name: "Edit profile" }).click();
  await edit.getByRole("button", { name: "Save" }).click();
  await expect(edit.getByText("Last answer: save")).toBeVisible();

  await page.goto("/ui/tabs");
  const tabs = preview(page, "tabs-2");
  await tabs.getByRole("button", { name: "Open the settings" }).click();
  await expect(tabs.getByRole("tab", { name: "Settings" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await page.goto("/ui/popover");
  const filters = preview(page, "popover-2");
  await filters.getByRole("button", { name: "Filters" }).click();
  await expect(filters.getByText("Choosing filters…")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(filters.getByText("All items")).toBeVisible();
  await page.goto("/ui/menu");
  const editor = preview(page, "menu-2");
  await editor.getByRole("button", { name: "View" }).click();
  await page.getByRole("menuitemcheckbox", { name: "Wrap lines" }).click();
  await expect(editor.getByText(/lines do not wrap/)).toBeVisible();
});

test("the site's theme toggle drives the demos", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/ui/dialog");
  const button = preview(page).getByRole("button", { name: "Delete project…" });
  const look = () =>
    button.evaluate((element) => {
      const style = getComputedStyle(element);
      return [style.backgroundColor, style.color];
    });
  expect(await look()).toEqual(["rgb(255, 255, 255)", "rgb(0, 0, 0)"]);
  await page.getByRole("button", { name: /theme/i }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(await look()).toEqual(["rgb(0, 0, 0)", "rgb(255, 255, 255)"]);
});

test("demos keep the default theme's look, not the site's styles", async ({ page }) => {
  await page.goto("/ui/dialog");
  await preview(page).getByRole("button", { name: "Delete project…" }).click();
  const title = page.getByRole("alertdialog").getByRole("heading", { name: "Delete project?" });
  await expect(title).toBeVisible();
  const style = await title.evaluate((element) => {
    const computed = getComputedStyle(element);
    return { size: computed.fontSize, border: computed.borderTopWidth };
  });
  // The theme's 1.125rem title, without the docs' section rule above headings.
  expect(style).toEqual({ size: "18px", border: "0px" });
  // The theme loads on the /ui pages only.
  const background = () =>
    page.evaluate(() =>
      getComputedStyle(document.documentElement).getPropertyValue("--lu-background").trim(),
    );
  expect(await background()).not.toBe("");
  await page.goto("/docs/concepts/styles");
  expect(await background()).toBe("");
});

test("the themed guide renders the copied table and a single loading status", async ({ page }) => {
  await page.goto("/ui/themed-components/");
  const table = page.getByRole("region", { name: "Recent invoices" });
  await expect(table.getByRole("table")).toBeVisible();
  await expect(table).toHaveAttribute("tabindex", "0");
  const account = page.getByRole("status", { name: "Loading account" });
  await expect(account).toBeVisible();
  await expect(account).toHaveAttribute("aria-busy", "true");
  await expect(account.locator('.lu-skeleton[aria-hidden="true"]')).toHaveCount(3);
  await expect(account.locator('[data-shape="circle"]')).toHaveCSS("border-radius", "50%");
});

test("the theming page shows every --lu- property in light and dark", async ({ page }) => {
  await page.goto("/ui/theming");
  const table = page.getByRole("region", { name: "Table: Property, Light, Dark" });
  await expect(table.getByRole("row", { name: /--lu-background #fff #000/ })).toBeVisible();
  await expect(table.getByRole("row", { name: /--lu-radius/ })).toBeVisible();
  const dark = page.locator(".scheme").filter({ hasText: "Dark" }).locator(".lu-button").first();
  expect(await dark.evaluate((element) => getComputedStyle(element).backgroundColor)).toBe(
    "rgb(0, 0, 0)",
  );
});

test("the old /docs/ui URLs redirect to /ui, and the docs list the UI pages", async ({
  page,
  baseURL,
}) => {
  for (const [from, to] of [
    ["/docs/ui", "/ui/"],
    ["/docs/ui/dialog", "/ui/dialog/"],
    ["/lumiose/docs/ui/tabs", "/lumiose/ui/tabs/"],
  ] as const) {
    await page.goto(from);
    await page.waitForURL(`${baseURL}${to}`);
  }
  await page.goto("/docs/concepts/islands");
  await expect(
    page.getByRole("navigation", { name: "Docs" }).getByRole("link", { name: "Popover" }),
  ).toHaveAttribute("href", "/ui/popover/");
});

test("search finds the UI pages", async ({ page }) => {
  await page.goto("/ui/tabs");
  await expect(page.locator(".search[data-ready]")).toBeAttached();
  await page.getByRole("combobox", { name: "Search the docs" }).fill("tooltip");
  const option = page.getByRole("listbox", { name: "Search the docs" }).getByRole("option").first();
  await expect(option).toContainText("UI · Components");
  await option.click();
  await expect(page).toHaveURL(/\/ui\/tooltip/);
});

test("the virtual grid demo fills its preview and renders multiple columns", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const expectMultiColumn = async (grid: ReturnType<Page["locator"]>) => {
    await grid.scrollIntoViewIfNeeded();
    await expect(grid).toHaveAttribute("data-mounted", "");
    const firstRow = await grid.locator("li[data-row='0']").count();
    expect(firstRow).toBeGreaterThan(1);
    const lefts = await grid
      .locator("li[data-row='0']")
      .evaluateAll((items) => new Set(items.map((el) => el.getBoundingClientRect().x)).size);
    expect(lefts).toBeGreaterThan(1);
  };

  await page.goto("/ui");
  await expectMultiColumn(cell(page, "Virtual Grid").locator("ul[aria-label='Entries']"));

  await page.goto("/ui/virtual-grid");
  await expectMultiColumn(preview(page).locator("ul[aria-label='Entries']"));
});

const shot = (name: string) => `../../backlog/assets/redesign/task-614-${name}.jpg`;

// SCREENSHOTS=1 pnpm screenshots: TASK-614's captures, in both themes.
test("ui screenshots", async ({ page }) => {
  test.skip(!process.env["SCREENSHOTS"], "Set SCREENSHOTS=1 to capture.");
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const scheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/ui");
    await page.waitForTimeout(300);
    await page.screenshot({ path: shot(`index-${scheme}`), quality: 80 });
    await page.goto("/ui/tabs");
    await page.waitForTimeout(300);
    await page.screenshot({ path: shot(`tabs-${scheme}`), quality: 80 });
    await page.goto("/ui/dialog");
    await preview(page).getByRole("button", { name: "Delete project…" }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: shot(`dialog-open-${scheme}`), quality: 80 });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/ui");
  await page.screenshot({ path: shot("index-phone"), quality: 80 });
  await page.goto("/ui/tabs");
  await page.screenshot({ path: shot("tabs-phone"), quality: 80 });
});
