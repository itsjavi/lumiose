import { test, expect, type Page } from "@playwright/test";

async function markup(page: Page) {
  await expect(page.locator("section[role=status] h5")).toHaveText("Invitation");
  await expect(page.locator("lu-clipboard strong")).toHaveText("Welcome");
  await expect(page.locator("lu-clipboard button i")).toHaveText("Copy");
  await expect(page.locator("[data-page] + small")).toHaveCount(1);
  await expect(page.locator("summary > h4")).toHaveAttribute("aria-level", "5");
  await expect(page.locator("section[role=region]")).toHaveText("Free");
  await expect(page.locator("dialog").first()).toHaveAttribute("aria-labelledby", "settings-title");
  await expect(page.locator("dialog h3")).toHaveText("Preferences");
  await expect(page.locator("main a")).toHaveCount(4);
  await expect(page.locator("button[data-design][type=submit]")).toHaveAttribute("name", "action");
  await expect(page.getByRole("button", { name: "Unavailable" })).toBeDisabled();
  await expect(page.getByRole("link", { name: "Router", exact: true })).toHaveAttribute(
    "href",
    "/tooltip",
  );
  await expect(page.getByRole("button", { name: "Blocked" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
  await expect(page.locator("a button, button a, [render]")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Menu guide" })).toHaveAttribute("href", "/menu");
  await expect(page.getByRole("link", { name: "Router guide" })).toHaveAttribute(
    "href",
    "/tooltip",
  );
}

test.describe("server markup", () => {
  test.use({ javaScriptEnabled: false });
  test("tag and callback parts without scripts", async ({ page }) => {
    await page.goto("/composition");
    await markup(page);
  });
});

test("hydration preserves the focused link and its tooltip", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (msg) => {
    if (msg.text().includes("LUM4006")) errors.push(msg.text());
  });
  let release!: () => void;
  const scripts = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() === "script") await scripts;
    await route.continue();
  });
  await page.goto("/composition", { waitUntil: "commit" });
  const link = page.getByRole("link", { name: "Menu guide" });
  const original = await link.elementHandle();
  try {
    await link.focus();
  } finally {
    release();
  }
  await expect(page.locator("[data-ready]")).toBeAttached();
  await markup(page);
  expect(await original!.evaluate((el) => el === document.activeElement)).toBe(true);
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Router guide" })).toBeFocused();
  await expect(page.getByRole("tooltip")).toHaveText("Follow the link");
  expect(errors).toEqual([]);
});

for (const strict of [false, true]) {
  test(`one action and a tooltip share a trigger (stylesheet anchors: ${strict})`, async ({
    page,
  }) => {
    await page.goto("/composition");
    await expect(page.locator("[data-ready]")).toBeAttached();
    if (strict)
      await page.evaluate(() => {
        const sheet = document.createElement("style");
        document.head.append(sheet);
        for (const [i, el] of [...document.querySelectorAll("[style]")].entries()) {
          el.setAttribute("data-l-v", String(i));
          sheet.sheet!.insertRule(`[data-l-v="${i}"]{${el.getAttribute("style")}}`);
          el.removeAttribute("style");
        }
      });
    for (const [name, tip] of [
      ["Commands", "Show commands"],
      ["Settings", "Open settings"],
      ["Bold", "Make bold"],
    ] as const) {
      const button = page.getByRole("button", { name, exact: true });
      await expect(button).toHaveAttribute("type", "button");
      await button.hover();
      const tooltip = page.getByRole("tooltip");
      await expect(tooltip).toHaveText(tip);
      const box = (await button.boundingBox())!;
      const pos = (await tooltip.boundingBox())!;
      expect(Math.abs(pos.x + pos.width / 2 - box.x - box.width / 2)).toBeLessThan(3);
      await button.click();
      if (name === "Commands") {
        const menu = page.getByRole("menu");
        await expect(menu).toBeVisible();
        expect(Math.abs((await menu.boundingBox())!.x - box.x)).toBeLessThan(3);
        await page.keyboard.press("Escape");
      } else if (name === "Settings") {
        await expect(page.getByRole("dialog", { name: "Preferences" })).toBeVisible();
        await page.getByText("Dismiss").click();
      } else await expect(button).toHaveAttribute("aria-pressed", "true");
    }
  });
}

test("a non-native stepper stays out of the tab order as its limit changes", async ({ page }) => {
  await page.goto("/composition");
  await expect(page.locator("[data-ready]")).toBeAttached();
  const step = page.getByRole("button", { name: "Increase" });
  const input = page.getByRole("spinbutton", { name: "Quantity" });
  await expect(step).toHaveAttribute("tabindex", "-1");
  await step.click();
  await expect(input).toHaveValue("2");
  await expect(step).toHaveAttribute("aria-disabled", "true");
  await input.press("ArrowDown");
  await expect(input).toHaveValue("1");
  await expect(step).toBeEnabled();
  await expect(step).toHaveAttribute("tabindex", "-1");
});

test("non-native buttons activate only once and respect disabled state", async ({ page }) => {
  await page.goto("/composition");
  await expect(page.locator("[data-ready]")).toBeAttached();
  const open = page.getByRole("button", { name: "Open panel" });
  await expect(open).toHaveAttribute("tabindex", "0");
  await open.press("Enter");
  await expect(page.getByRole("dialog", { name: "Panel" })).toBeVisible();
  await page.getByRole("button", { name: "Close panel" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  const count = page.getByRole("button", { name: "Count" });
  const output = page.locator("output");
  await count.press("Enter");
  await expect(output).toHaveText("1");
  await page.keyboard.down("Space");
  await expect(output).toHaveText("1");
  await page.keyboard.up("Space");
  await expect(output).toHaveText("2");
  await count.click();
  await expect(output).toHaveText("3");
  const blocked = page.getByRole("button", { name: "Blocked" });
  await expect(blocked).toHaveAttribute("tabindex", "-1");
  await blocked.evaluate((el: HTMLElement) => {
    el.click();
    el.focus();
  });
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await expect(output).toHaveText("3");
  await expect(page).toHaveURL(/\/composition$/);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page).toHaveURL(/\?action=save$/);
});
