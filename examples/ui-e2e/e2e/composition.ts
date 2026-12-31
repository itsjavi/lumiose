import { expect, test, type Locator, type Page } from "@playwright/test";

export function entries(form: Locator) {
  return form.evaluate((node: HTMLFormElement) => [...new FormData(node).entries()]);
}

// Each case gets fresh server HTML. In the third case the test drives a real signal change
// and checks its effect on the widget before using the keyboard again.
export function composition(
  title: string,
  path: string,
  check: (page: Page, state: "server" | "upgraded" | "updated") => Promise<void>,
) {
  test.describe(title, () => {
    for (const state of ["server", "upgraded", "updated"] as const) {
      test.describe(state, () => {
        test.use({ javaScriptEnabled: state !== "server" });
        test(path, async ({ page }) => {
          const errors: string[] = [];
          page.on("pageerror", (error) => {
            // Harmless by spec: an observed size changed again in the same frame and the
            // notification waits for the next one. The measured Command grid settles over two
            // frames because rows are placed in the frame they are measured in (decision-84,
            // TASK-687); WebKit reports the notice as an error, Chromium doesn't.
            if (error.message.startsWith("ResizeObserver loop")) return;
            errors.push(error.message);
          });
          page.on("console", (message) => {
            if (
              message.text().includes("LUM4006") ||
              (state !== "server" && message.type() === "error")
            )
              errors.push(message.text());
          });
          await page.goto(path);
          if (state !== "server") await expect(page.locator("[data-ready]")).toBeAttached();
          await check(page, state);
          expect(errors).toEqual([]);
        });
      });
    }
  });
}
