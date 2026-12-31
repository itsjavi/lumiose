// The default theme paints the page (decision-102, TASK-670): `:root` takes `--lu-background` and
// `--lu-foreground` in light and dark, and app CSS outside layers still wins.
import { expect, test } from "@playwright/test";
import { SCHEMES } from "./a11y.ts";

const paint = () => {
  const root = getComputedStyle(document.documentElement);
  const probe = document.createElement("div");
  probe.style.background = "var(--lu-background)";
  probe.style.color = "var(--lu-foreground)";
  document.body.append(probe);
  const theme = getComputedStyle(probe);
  const result = {
    background: root.backgroundColor,
    color: root.color,
    themeBackground: theme.backgroundColor,
    themeColor: theme.color,
  };
  probe.remove();
  return result;
};

for (const scheme of SCHEMES) {
  test(`the page has the theme's background and text colour (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("/editable");
    const before = await page.evaluate(paint);
    expect(before.background).toBe(before.themeBackground);
    expect(before.color).toBe(before.themeColor);
    expect(before.background).toBe(scheme === "dark" ? "rgb(0, 0, 0)" : "rgb(255, 255, 255)");

    await page.addStyleTag({ content: ":root { background: rgb(1, 2, 3); color: rgb(4, 5, 6); }" });
    const after = await page.evaluate(paint);
    expect([after.background, after.color]).toEqual(["rgb(1, 2, 3)", "rgb(4, 5, 6)"]);
  });
}
