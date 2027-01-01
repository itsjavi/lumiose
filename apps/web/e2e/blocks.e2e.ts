import { expect, test } from "@playwright/test";

test.describe("gallery without scripts", () => {
  test.use({ javaScriptEnabled: false });

  test("every block link leads to a readable source and setup", async ({ page }) => {
    await page.goto("/ui/blocks/");
    const links = page.getByRole("navigation", { name: "Blocks" }).getByRole("link");
    await expect(links).toHaveCount(8);
    for (const link of await links.all()) {
      const slug = await link.getAttribute("data-block-link");
      const example = page.locator(`[data-example="${slug}"]`);
      await link.click();
      await expect(example).toBeInViewport();
      await example.getByText("View source and setup").click();
      const source = example.locator(".block-file code");
      await expect(source.first()).toContainText("npx lumiose ui add");
      await expect(source.filter({ hasText: "export function" })).toBeVisible();
      await expect(example.locator(".block-file button").first()).toBeHidden();
    }
  });

  test("saving workspace drafts by keyboard or button never sends them to the server", async ({
    page,
  }) => {
    await page.goto("/ui/blocks/?block=workspace");
    const app = page.locator("[data-workspace]");
    const title = app.getByRole("textbox", { name: "Release title" });
    const requests: string[] = [];
    page.on("request", (request) => {
      if (request.isNavigationRequest()) requests.push(request.url());
    });
    await title.fill("Unannounced release");
    await app.getByRole("textbox", { name: "Production notes" }).fill("Private notes");
    await title.press("Enter");
    await app.getByRole("button", { name: "Save changes" }).click();
    await expect(title).toHaveValue("Unannounced release");
    await expect(page).toHaveURL(/\?block=workspace$/);
    expect(requests).toEqual([]);
  });
});

test("current block remains distinct and follows history, including in forced colors", async ({
  page,
  browserName,
}) => {
  // WebKit does not emulate forced colors. Still check selection and history there.
  if (browserName !== "webkit") await page.emulateMedia({ forcedColors: "active" });
  await page.goto("/ui/blocks/");
  const current = page.locator("[data-block-link][aria-current=page]");
  await expect(current).toHaveText("Release workspace");
  await page.getByRole("link", { name: "Team members", exact: true }).press("Enter");
  await expect(current).toHaveText("Team members");
  if (browserName !== "webkit") await expect(current).toHaveCSS("forced-color-adjust", "none");
  const background = await current.evaluate((el) => getComputedStyle(el).backgroundColor);
  await expect(page.locator("[data-block-link=workspace]")).not.toHaveCSS(
    "background-color",
    background,
  );
  await page.goBack();
  await expect(current).toHaveText("Release workspace");
});

test("copy keeps its label and announces success or the manual selection", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          if (document.documentElement.dataset.copied) throw new Error("Permission denied");
          document.documentElement.dataset.copied = text;
        },
      },
    });
  });
  await page.goto("/ui/blocks/?block=checkout#source-checkout");
  const file = page.locator("#source-checkout .block-file").first();
  const copy = file.getByRole("button", { name: "Copy Terminal" });
  const command = await file.locator("code").textContent();
  expect(command).toContain("typography");
  await copy.press("Enter");
  await expect(copy).toHaveText("Copy");
  await expect(file.getByRole("status")).toHaveText("Copied.");
  expect(await page.evaluate(() => document.documentElement.dataset.copied)).toBe(command);
  await copy.press("Enter");
  await expect(copy).toHaveText("Copy");
  await expect(file.getByRole("status")).toContainText("Use your keyboard to copy");
  await expect(file.locator("pre")).toBeFocused();
  expect(await page.evaluate(() => getSelection()?.toString())).toBe(command);
});

for (const route of ["blocks", "theme-editor"]) {
  test(`Tab reaches the reporting period after switching from Workspace in ${route}`, async ({
    page,
  }) => {
    await page.goto(`/ui/${route}/?block=workspace`);
    await expect(page.locator("[data-workspace]:visible")).toBeVisible();
    if (route === "blocks") {
      await page.getByRole("link", { name: "Streaming analytics" }).press("Enter");
      await page.getByRole("link", { name: "Open in theme editor" }).press("Tab");
    } else {
      await expect(page.locator("#lab")).toHaveAttribute("data-ready", "true");
      await page.locator("#example").selectOption("analytics");
      await page.locator("#compare").press("Tab");
    }
    const report = page.locator("[data-analytics]:visible");
    await expect(report.getByRole("button", { name: "14 days" })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(report.getByRole("button", { name: "7 days" })).toBeFocused();
    await page.keyboard.press("Space");
    await expect(report.getByRole("listitem")).toHaveCount(7);
  });
}
