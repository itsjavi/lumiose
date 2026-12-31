// Input Group (TASK-630): one outer border around Input, textarea, and inline/block addons using
// :has(:focus-visible), Field invalid/disabled propagation, pointer click focus transfer on
// non-interactive addons without stealing clicks from addon buttons, zero-JS layout, RTL, reflow
// at 320px, forced colors, and WCAG 2.2 AA axe checks in light and dark.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders one outer frame with focus ring and invalid/disabled state", async ({ page }) => {
    await page.goto("/input-group");
    const search = page.getByRole("searchbox", { name: "Search the docs" });
    const searchGroup = search.locator("xpath=ancestor::lu-input-group");
    await search.focus();
    // Playwright's focus() triggers :focus-visible on text controls.
    const styles = await searchGroup.evaluate((group) => {
      const input = group.querySelector("input")!;
      return {
        groupBorder: getComputedStyle(group).borderTopWidth,
        groupOutline: getComputedStyle(group).outlineStyle,
        inputBorder: getComputedStyle(input).borderTopWidth,
        inputOutline: getComputedStyle(input).outlineStyle,
      };
    });
    expect(styles).toEqual({
      groupBorder: "1px",
      groupOutline: "solid",
      inputBorder: "0px",
      inputOutline: "none",
    });
    await expect(page.getByTestId("invalid-group")).toHaveAttribute("data-invalid", "");
    await expect(page.getByTestId("disabled-group")).toHaveAttribute("data-disabled", "");
  });
});

test.describe("Input Group", () => {
  test("clicking non-interactive addons focuses the inner control; buttons keep their clicks", async ({
    page,
  }) => {
    await page.goto("/input-group");
    const search = page.getByRole("searchbox", { name: "Search the docs" });
    await page.getByTestId("search-icon").click();
    await expect(search).toBeFocused();
    await search.blur();
    await page.getByTestId("search-kbd").click();
    await expect(search).toBeFocused();

    // Textarea with block-start header and block-end toolbar.
    const note = page.getByRole("textbox", { name: "Release note" });
    await page.getByTestId("file-header").click();
    await expect(note).toBeFocused();
    await note.blur();
    await page.getByTestId("composer-toolbar").getByText("Markdown").click();
    await expect(note).toBeFocused();

    // Clicking an addon button focuses/clicks the button rather than stealing focus to the input.
    const send = page.getByTestId("composer-toolbar").getByRole("button", { name: "Send" });
    await send.click();
    await expect(send).toBeFocused();
    await expect(note).not.toBeFocused();

    // Disabled control must not take focus from addon click.
    const disabledInput = page.getByRole("textbox", { name: "Locked key" });
    await page.getByTestId("disabled-group").getByText("Key").click();
    await expect(disabledInput).not.toBeFocused();
  });

  test("focusing an addon button rings only the button, not the outer frame", async ({ page }) => {
    await page.goto("/input-group");
    const copy = page.getByRole("button", { name: "Copy" });
    const group = copy.locator("xpath=ancestor::lu-input-group");
    await copy.focus();
    const state = await group.evaluate((el) => {
      const btn = el.querySelector("button")!;
      return {
        groupOutline: getComputedStyle(el).outlineStyle,
        buttonOutline: getComputedStyle(btn).outlineStyle,
      };
    });
    expect(state).toEqual({
      groupOutline: "none",
      buttonOutline: "solid",
    });
  });

  test("works inside an island with reactive input binding and button clicks", async ({ page }) => {
    await page.goto("/input-group/island");
    const state = page.getByTestId("group-state");
    await expect(state).toHaveText("domain: empty, note: 0, actions: 0");
    await page.getByRole("textbox", { name: "Domain" }).fill("example.dev");
    await page.getByRole("button", { name: "Check" }).click();
    await expect(state).toHaveText("domain: example.dev, note: 0, actions: 1");
    await page.getByRole("textbox", { name: "Message" }).fill("Hello");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(state).toHaveText("domain: example.dev, note: 5, actions: 2");
  });

  test("mirrors inline addons cleanly in RTL", async ({ page }) => {
    await page.goto("/input-group");
    await rtl(page);
    const search = page.getByRole("searchbox", { name: "Search the docs" });
    const iconBox = (await page.getByTestId("search-icon").boundingBox())!;
    const inputBox = (await search.boundingBox())!;
    const kbdBox = (await page.getByTestId("search-kbd").boundingBox())!;
    expect(iconBox.x).toBeGreaterThan(inputBox.x);
    expect(kbdBox.x).toBeLessThan(inputBox.x);
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes on the page and island (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/input-group");
      expect(await axe(page)).toEqual([]);
      await page.goto("/input-group/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("targets are at least 24px and reflows cleanly at 320px with text spacing", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/input-group");
    expect(await smallTargets(page.locator("main"))).toEqual([]);
    await page.addStyleTag({ content: TEXT_SPACING });
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(wide).toBeLessThanOrEqual(0);
    expect(await clipped(page.locator("main"))).toEqual([]);
  });

  test("keeps visible invalid state in forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/input-group");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    const outline = await page
      .getByTestId("invalid-group")
      .evaluate(
        (el) => `${getComputedStyle(el).outlineWidth} ${getComputedStyle(el).outlineStyle}`,
      );
    expect(outline).toBe("2px solid");
  });
});

test("Field and InputGroup follow the disabled fieldset they are connected to", async ({
  page,
}) => {
  await page.goto("/input-group");
  await page.evaluate(async () => {
    await Promise.all(
      ["lu-field", "lu-input-group"].map((name) => customElements.whenDefined(name)),
    );
    const outer = document.createElement("fieldset");
    outer.id = "outer";
    outer.innerHTML = `<fieldset><lu-field id="dynamic" validation-mode="onChange">
      <lu-input-group><input id="name" required aria-label="Name"></lu-input-group>
      <output id="dynamic-error" for="name" hidden></output>
    </lu-field></fieldset>`;
    document.body.append(outer);
  });
  const field = page.locator("#dynamic");
  const input = field.locator("input");
  const group = field.locator("lu-input-group");
  const error = field.locator("output");
  await input.fill("a");
  await input.clear();
  await expect(error).toBeVisible();
  await expect(group).toHaveAttribute("data-invalid", "");
  await page.locator("#outer").evaluate((outer) => outer.setAttribute("disabled", ""));
  await expect(error).toBeHidden();
  await expect(group).toHaveAttribute("data-disabled", "");
  await expect(group).not.toHaveAttribute("data-invalid", "");
  await field.evaluate((element) => document.body.append(element));
  await expect(group).not.toHaveAttribute("data-disabled", "");
  await input.fill("b");
  await input.clear();
  await expect(error).toBeVisible();
  await expect(group).toHaveAttribute("data-invalid", "");
});
