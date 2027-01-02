import { expect, test, type Page } from "@playwright/test";
import { axe, SCHEMES } from "./a11y.ts";

const entries = (page: Page) =>
  page.locator("form").evaluate((form) => [...new FormData(form as HTMLFormElement)]);
const initial = [
  ["city", "lis"],
  ["labels", "bug"],
  ["labels", "docs"],
  ["days", "Friday"],
];

for (const colorScheme of SCHEMES) {
  test(`Listbox names and selection pass axe in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/listbox");
    await expect(page.getByRole("group", { name: "Portugal" })).toBeVisible();
    await page.getByRole("listbox", { name: "Destination" }).focus();
    expect(await axe(page)).toEqual([]);
  });
}

test("single selection only commits on activation and reset restores all fields", async ({
  page,
}) => {
  await page.goto("/listbox");
  const list = page.getByRole("listbox", { name: "Destination" });
  const active = list.locator("[data-highlighted]");
  await expect(page.locator("input[data-selection]")).toHaveCount(0);
  expect(await entries(page)).toEqual(initial);
  await page.getByText("Destination", { exact: true }).click();
  await expect(list).toBeFocused();
  await list.press("ArrowDown");
  await expect(active).toHaveText("Porto");
  await list.press("s");
  await expect(active).toHaveText("Seville");
  await expect(list).toHaveAttribute("aria-activedescendant", (await active.getAttribute("id"))!);
  expect(await entries(page)).toEqual(initial);
  await list.press("Enter");
  await expect(active).toHaveAttribute("aria-selected", "true");
  await list.press("Home");
  await list.press("Space");
  expect(await entries(page)).toEqual(initial);
  await page.getByRole("option", { name: "Madrid" }).click();
  expect(await entries(page)).toEqual([["city", "mad"], ...initial.slice(1)]);
  await page.getByRole("button", { name: "Reset" }).click();
  expect(await entries(page)).toEqual(initial);
});

test("toggles, ranges and scoped select-all skip disabled options", async ({ page }) => {
  await page.goto("/listbox");
  const list = page.getByRole("listbox", { name: "Project labels" });
  const chosen = list.getByRole("option", { selected: true });
  await list.press("Space");
  await expect(chosen).toHaveText(["Documentation"]);
  await list.press("End");
  await list.press("Enter");
  await expect(chosen).toHaveText(["Documentation", "Feature"]);
  await list.press("Control+a");
  await expect(chosen).toHaveCount(4);
  await list.press("Meta+a");
  await expect(chosen).toHaveCount(0);
  await list.getByText("Design").click();
  await list.press("Shift+ArrowDown");
  await expect(chosen).toHaveText(["Design", "Documentation"]);
  await list.press("Shift+ArrowUp");
  await expect(chosen).toHaveText(["Design"]);
  await list.getByText("Feature").click({ modifiers: ["Shift"] });
  await expect(chosen).toHaveText(["Design", "Documentation", "Feature"]);
  await list.getByText("Support").click({ force: true });
  await expect(chosen).toHaveText(["Design", "Documentation", "Feature"]);
  await page.getByRole("button", { name: "Submit" }).focus();
  await page.keyboard.press("Control+a");
  await expect(chosen).toHaveCount(3);
  await page.getByRole("button", { name: "Reset" }).click();
  expect(await entries(page)).toEqual(initial);
});

test("the island hydrates, binds in both directions and follows reset", async ({ page }) => {
  const issues: string[] = [];
  page.on("console", (m) => {
    if (m.type() === "error" || m.text().includes("LUM4006")) issues.push(m.text());
  });
  page.on("pageerror", (error) => issues.push(error.message));
  await page.goto("/listbox");
  const list = page.getByRole("listbox", { name: "Office days" });
  await page.getByRole("button", { name: "Midweek only" }).click();
  await expect(list.getByRole("option", { selected: true })).toHaveText(["Wednesday"]);
  await list.getByText("Monday").click();
  await expect(page.locator("output")).toHaveText("Monday, Wednesday");
  expect((await entries(page)).slice(3)).toEqual([
    ["days", "Monday"],
    ["days", "Wednesday"],
  ]);
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.locator("output")).toHaveText("Friday");
  expect(issues).toEqual([]);
});

test("focus and selection remain distinct in forced colors and RTL", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active" });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/listbox");
  await page.evaluate(() => (document.documentElement.dir = "rtl"));
  const list = page.getByRole("listbox", { name: "Destination" });
  await list.press("ArrowDown");
  const selected = list.getByRole("option", { selected: true });
  await expect(selected).toHaveText(["Lisbon"]);
  await expect(list.locator("[data-highlighted]")).toHaveText("Porto");
  expect(await selected.evaluate((el) => getComputedStyle(el, "::before").maskImage)).not.toBe(
    "none",
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test.describe("touch", () => {
  test.use({ hasTouch: true });
  test("a tap toggles just the touched label", async ({ page }) => {
    await page.goto("/listbox");
    const list = page.getByRole("listbox", { name: "Project labels" });
    const chosen = list.getByRole("option", { selected: true });
    await list.getByText("Design").tap();
    await expect(chosen).toHaveText(["Bug", "Design", "Documentation"]);
    await list.getByText("Bug").tap();
    await expect(chosen).toHaveText(["Design", "Documentation"]);
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("submits only the initial choices through hidden inputs", async ({ page }) => {
    await page.goto("/listbox");
    await page.getByRole("option", { name: "Madrid" }).click();
    await expect(page.getByRole("option", { selected: true })).toHaveText([
      "Lisbon",
      "Bug",
      "Documentation",
      "Friday",
    ]);
    await page.getByRole("button", { name: "Submit" }).click();
    await expect(page).toHaveURL(/city=lis&labels=bug&labels=docs&days=Friday/);
  });
});
