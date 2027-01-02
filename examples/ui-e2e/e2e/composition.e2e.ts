import { test, expect, type Page } from "@playwright/test";

async function markup(page: Page) {
  await expect(page.locator("summary > h4")).toHaveAttribute("aria-level", "5");
  await expect(page.locator("section[role=region]")).toHaveText("Free");
  await expect(page.locator("dialog")).toHaveAttribute("aria-labelledby", "settings-title");
  await expect(page.locator("dialog h3")).toHaveText("Preferences");
  await expect(page.locator("main a")).toHaveCount(2);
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
