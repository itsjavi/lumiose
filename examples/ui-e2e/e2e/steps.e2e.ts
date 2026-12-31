// Steps (TASK-650): no-JS fallback, horizontal interactive wizard (trigger clicks, Prev/Next,
// CompletedContent at step === count, aria-current="step", visually-hidden localized Completed
// status, state flags & Indicator check icon), linear mode, vertical sidebar AND vertical
// nested-item layouts (ArrowDown/ArrowUp + panel visibility), Steps.Link routed stepper &
// progress-only tracker (<ol role="list">, no role="tablist"), island bind:step / onStepChange /
// onStepComplete sync, RTL arrow reversal & logical layout, localized lang="es", forced-colors,
// 320px reflow + >=24px targets + text spacing, WCAG 2.2 AA axe in light & dark, and zero island
// runtime on the server-rendered page.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, focusRing, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders active content visible, inactive panels hidden, and working Steps.Link", async ({
    page,
  }) => {
    await page.goto("/steps");

    const horizontal = page.getByTestId("horizontal-steps");
    const list = horizontal.locator("ol[data-list]");
    await expect(list).toHaveAttribute("role", "list");
    await expect(horizontal.locator('[role="tablist"]')).toHaveCount(0);

    await expect(horizontal.locator('[data-content][data-index="0"]')).toBeVisible();
    await expect(horizontal.locator('[data-content][data-index="1"]')).toBeHidden();
    await expect(horizontal.locator('[data-content][data-index="2"]')).toBeHidden();
    await expect(horizontal.locator("[data-completed-content]")).toBeHidden();
    await expect(horizontal.locator('[data-item][data-index="0"] [data-trigger]')).toHaveAttribute(
      "aria-current",
      "step",
    );

    for (const part of ["trigger", "prev", "next"]) {
      await expect(horizontal.locator(`button[data-${part}]`).first()).toBeHidden();
    }
    const progress = page.getByTestId("progress-steps");
    await expect(progress.locator('li[aria-current="step"]')).toHaveText("Packed");
    await expect(progress.locator("li[data-complete] > [data-sr-status]")).toHaveText(
      ", Completed",
    );
    await expect(page.getByTestId("nested-steps").locator("[data-content]:visible")).toHaveText(
      /Nested panel 2/,
    );

    const links = page.getByTestId("link-steps");
    await expect(links.locator('[data-item][data-index="1"] [data-link]')).toHaveAttribute(
      "aria-current",
      "step",
    );
    await links.getByRole("link", { name: /Billing/ }).click();
    await expect(page).toHaveURL(/#step-billing$/);
  });
});

test.describe("Steps", () => {
  test("keyboard focus stays on Next at completion and Back at the first step", async ({
    page,
  }) => {
    await page.goto("/steps");
    const wizard = page.getByTestId("horizontal-steps");
    const next = wizard.getByRole("button", { name: "Next" });
    const back = wizard.getByRole("button", { name: "Back" });
    await next.focus();
    for (let i = 0; i < 3; i++) await page.keyboard.press("Enter");
    await expect(wizard.locator("[data-completed-content]")).toBeVisible();
    await expect(next).toBeDisabled();
    await expect(next).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(back).toBeFocused();
    for (let i = 0; i < 3; i++) await page.keyboard.press("Space");
    await expect(wizard.locator("[data-content]").first()).toBeVisible();
    await expect(back).toBeDisabled();
    await expect(back).toBeFocused();
  });

  test("horizontal wizard: clicks, Prev/Next, CompletedContent, aria-current, SR status, and Indicator check icon", async ({
    page,
  }) => {
    await page.goto("/steps");
    await page.waitForFunction(() => customElements.get("lu-steps"));

    const scope = page.getByTestId("horizontal-steps");
    const triggers = scope.locator("button[data-trigger]");
    const prev = scope.locator("button[data-prev]");
    const next = scope.locator("button[data-next]");
    const done = scope.locator("[data-completed-content]");

    await expect(prev).toBeDisabled();
    await expect(next).toBeEnabled();
    await expect(triggers.nth(0)).toHaveAttribute("aria-current", "step");
    await expect(scope.locator('[data-content][data-index="0"]')).toBeVisible();
    await expect(done).toBeHidden();

    // Advance via Next button
    await next.click();
    await expect(scope.locator("[data-state]")).toHaveCount(0);
    await expect(triggers.nth(0)).toHaveAttribute("data-complete", "");
    await expect(triggers.nth(1)).toHaveAttribute("data-current", "");
    await expect(triggers.nth(2)).toHaveAttribute("data-incomplete", "");
    await expect(triggers.nth(0).locator("[data-sr-status]")).toHaveText(", Completed");
    await expect(triggers.nth(0)).not.toHaveAttribute("aria-current");
    await expect(triggers.nth(1)).toHaveAttribute("aria-current", "step");
    await expect(scope.locator('[data-content][data-index="1"]')).toBeVisible();
    await expect(scope.locator('[data-content][data-index="0"]')).toBeHidden();
    await expect(prev).toBeEnabled();

    // Indicator on completed step paints the check mask instead of the step number.
    const checkMask = await triggers
      .nth(0)
      .locator("[data-indicator]")
      .evaluate((el) => {
        const before = getComputedStyle(el, "::before");
        return before.maskImage || before.webkitMaskImage;
      });
    expect(checkMask).toContain("data:image/svg+xml");

    // Click step 3 trigger directly, then Next to reach CompletedContent (step === count = 3).
    await triggers.nth(2).click();
    await expect(triggers.nth(2)).toHaveAttribute("aria-current", "step");
    await expect(scope.locator('[data-content][data-index="2"]')).toBeVisible();

    await next.click();
    await expect(scope).toHaveAttribute("data-complete", "");
    await expect(done).toBeVisible();
    await expect(scope.locator('[data-content][data-index="2"]')).toBeHidden();
    await expect(next).toBeDisabled();
    await expect(triggers.nth(2)).toHaveAttribute("data-complete", "");
    await expect(triggers.nth(2).locator("[data-sr-status]")).toHaveText(", Completed");

    // Back returns to step 2 and hides CompletedContent.
    await prev.click();
    await expect(done).toBeHidden();
    await expect(scope.locator('[data-content][data-index="2"]')).toBeVisible();
    await expect(triggers.nth(2)).toHaveAttribute("aria-current", "step");
  });

  test("linear mode blocks jumping forward while allowing Back and completed steps", async ({
    page,
  }) => {
    await page.goto("/steps");
    const scope = page.getByTestId("linear-steps");
    const triggers = scope.locator("button[data-trigger]");
    const next = scope.locator("button[data-next]");

    // Starts at step 1: step 0 complete (enabled), step 1 current (enabled), step 2 disabled.
    await expect(triggers.nth(0)).toBeEnabled();
    await expect(triggers.nth(1)).toBeEnabled();
    await expect(triggers.nth(2)).toBeDisabled();
    await expect(scope.locator('[data-content][data-index="1"]')).toBeVisible();

    // Arrow keys skip disabled step 2 and cycle only across enabled steps 0 and 1.
    await triggers.nth(0).focus();
    await page.keyboard.press("ArrowRight");
    await expect(triggers.nth(1)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(triggers.nth(0)).toBeFocused();

    // Clicking completed step 0 goes back cleanly.
    await triggers.nth(0).click();
    await expect(scope.locator('[data-content][data-index="0"]')).toBeVisible();
    await expect(triggers.nth(1)).toBeDisabled();
    await expect(triggers.nth(2)).toBeDisabled();

    // Sequential Next unlocks steps one by one.
    await next.click();
    await expect(triggers.nth(1)).toBeEnabled();
    await expect(triggers.nth(2)).toBeDisabled();
    await next.click();
    await expect(triggers.nth(2)).toBeEnabled();
    await expect(scope.locator('[data-content][data-index="2"]')).toBeVisible();
  });

  test("vertical sidebar and vertical nested-item layouts support ArrowDown/ArrowUp and panel switching", async ({
    page,
  }) => {
    await page.goto("/steps");

    // Vertical sidebar layout
    const sidebar = page.getByTestId("sidebar-steps");
    const sidebarTriggers = sidebar.locator("button[data-trigger]");
    await expect(sidebar).toHaveAttribute("data-orientation", "vertical");
    await expect(sidebar.locator('[data-content][data-index="0"]')).toBeVisible();

    await sidebarTriggers.nth(0).focus();
    await page.keyboard.press("ArrowDown");
    await expect(sidebarTriggers.nth(1)).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(sidebar.locator('[data-content][data-index="1"]')).toBeVisible();
    await expect(sidebar.locator('[data-content][data-index="0"]')).toBeHidden();
    await page.keyboard.press("End");
    await expect(sidebarTriggers.nth(2)).toBeFocused();
    await page.keyboard.press("Home");
    await expect(sidebarTriggers.nth(0)).toBeFocused();

    // Vertical nested-item layout (Steps.Content nested directly inside Steps.Item)
    const nested = page.getByTestId("nested-steps");
    const nestedTriggers = nested.locator("button[data-trigger]");
    await expect(nested.locator('[data-item][data-index="1"] > [data-content]')).toBeVisible();
    await expect(nested.locator('[data-item][data-index="0"] > [data-content]')).toBeHidden();

    await nestedTriggers.nth(1).focus();
    await page.keyboard.press("ArrowUp");
    await expect(nestedTriggers.nth(0)).toBeFocused();
    await page.keyboard.press(" ");
    await expect(nested.locator('[data-item][data-index="0"] > [data-content]')).toBeVisible();
    await expect(nested.locator('[data-item][data-index="1"] > [data-content]')).toBeHidden();
  });

  test("supports Steps.Link routed stepper and progress-only semantic ordered list", async ({
    page,
  }) => {
    await page.goto("/steps");

    const links = page.getByTestId("link-steps");
    await expect(links.locator('ol[role="list"]')).toHaveCount(1);
    await expect(links.locator('[role="tablist"]')).toHaveCount(0);
    await expect(links.locator('[data-item][data-index="0"] [data-sr-status]')).toHaveText(
      ", Completed",
    );
    await expect(links.locator('[data-item][data-index="1"] [data-link]')).toHaveAttribute(
      "aria-current",
      "step",
    );

    const progress = page.getByTestId("progress-steps");
    await expect(progress.locator('ol[role="list"]')).toHaveCount(1);
    await expect(progress.locator('[role="tablist"]')).toHaveCount(0);
    await expect(progress.locator('[data-item][data-index="0"]')).toHaveAttribute(
      "data-complete",
      "",
    );
    // Custom Indicator child ("A") is preserved untouched.
    await expect(progress.locator('[data-item][data-index="0"] [data-indicator]')).toHaveText("A");
    await expect(progress.locator('[data-item][data-index="0"] [data-sr-status]')).toHaveText(
      ", Completed",
    );
    await expect(progress.locator('[data-item][data-index="1"]')).toHaveAttribute(
      "aria-current",
      "step",
    );
  });

  test("syncs bind:step, onStepChange, and onStepComplete inside an island", async ({ page }) => {
    await page.goto("/steps/island");

    const island = page.getByTestId("island-steps");
    const controlled = page.getByTestId("controlled-steps");
    const state = page.getByTestId("step-state");
    const completed = page.getByTestId("completed-count");
    const lastChanged = page.getByTestId("last-changed");

    await expect(state).toHaveText("step: 0");
    await expect(completed).toHaveText("completed: 0");

    // Clicking Next inside bind:step stepper updates signal and synced controlled stepper.
    await island.locator("button[data-next]").click();
    await expect(state).toHaveText("step: 1");
    await expect(controlled.locator('[data-item][data-index="1"] [data-trigger]')).toHaveAttribute(
      "aria-current",
      "step",
    );

    // Clicking trigger on controlled stepper fires onStepChange and updates both.
    await controlled.locator('[data-item][data-index="2"] [data-trigger]').click();
    await expect(state).toHaveText("step: 2");
    await expect(lastChanged).toHaveText("lastChanged: 2");
    await expect(island.locator('[data-content][data-index="2"]')).toBeVisible();

    // Advancing to count fires onStepComplete and shows CompletedContent.
    await island.locator("button[data-next]").click();
    await expect(state).toHaveText("step: 3");
    await expect(completed).toHaveText("completed: 1");
    await expect(island.locator("[data-completed-content]")).toBeVisible();

    // External signal buttons drive both steppers cleanly.
    await page.getByTestId("reset-steps").click();
    await expect(state).toHaveText("step: 0");
    await expect(island.locator('[data-content][data-index="0"]')).toBeVisible();
    await page.getByTestId("jump-step-2").click();
    await expect(state).toHaveText("step: 2");
    await expect(island.locator('[data-content][data-index="2"]')).toBeVisible();
  });

  test("handles RTL arrow reversal, logical layout, and localized lang='es' labels", async ({
    page,
  }) => {
    await page.goto("/steps");

    const es = page.getByTestId("localized-steps");
    await expect(es.getByRole("button", { name: "Anterior" })).toBeVisible();
    await expect(es.getByRole("button", { name: "Siguiente" })).toBeVisible();
    await expect(es.locator('[data-item][data-index="0"] [data-sr-status]')).toHaveText(
      ", Completado",
    );

    // Switch page to RTL: on a single-row horizontal stepper, step 0 sits to the right of step 1,
    // and ArrowLeft moves forward (0 -> 1) while ArrowRight moves backward (1 -> 0).
    await rtl(page);
    const triggers = es.locator("button[data-trigger]");
    const box0 = (await triggers.nth(0).boundingBox())!;
    const box1 = (await triggers.nth(1).boundingBox())!;
    expect(box0.x).toBeGreaterThan(box1.x);

    await triggers.nth(0).focus();
    await page.keyboard.press("ArrowLeft");
    await expect(triggers.nth(1)).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(triggers.nth(0)).toBeFocused();
  });
});

test("a server-rendered page with Steps loads only the element's script and zero island runtime", async ({
  page,
}, testInfo) => {
  test.skip(testInfo.project.name === "dev", "the dev server always loads Vite's client");
  const scripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(new URL(request.url()).pathname);
  });
  await page.goto("/steps");
  await page.getByTestId("horizontal-steps").locator("button[data-next]").click();
  await expect(
    page.getByTestId("horizontal-steps").locator('[data-content][data-index="1"]'),
  ).toBeVisible();
  expect(scripts.length).toBeGreaterThan(0);
  expect(scripts.some((path) => /\/steps\.script-[\w-]+\.js$/.test(path))).toBe(true);
  expect(scripts.some((path) => /hydrate|loader|lumiose/i.test(path))).toBe(false);
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes on server and island pages (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/steps");
      expect(await axe(page)).toEqual([]);

      // Also check after completing the horizontal wizard.
      const horizontal = page.getByTestId("horizontal-steps");
      await horizontal.locator("button[data-next]").click();
      await horizontal.locator("button[data-next]").click();
      await horizontal.locator("button[data-next]").click();
      await expect(horizontal.locator("[data-completed-content]")).toBeVisible();
      expect(await axe(page)).toEqual([]);

      await page.goto("/steps/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("focus rings are visible, targets are >=24px, and 320px reflows cleanly with text spacing", async ({
    page,
  }) => {
    await page.goto("/steps");
    const trigger = page.getByTestId("horizontal-steps").locator("button[data-trigger]").first();
    await trigger.focus();
    // Simulate keyboard focus-visible via Tab from preceding element or keyboard navigation.
    await page.keyboard.press("ArrowRight");
    expect(await focusRing(page)).toBe("2px solid");

    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/steps");
    expect(await smallTargets(page.locator("main"))).toEqual([]);

    await page.addStyleTag({ content: TEXT_SPACING });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    expect(await clipped(page.locator("main"))).toEqual([]);
  });

  test("keeps icon masks visible in forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/steps");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    // WebKit has no forced-color-adjust; it maps colours without it.
    test.skip(
      !(await page.evaluate(() => CSS.supports("forced-color-adjust", "none"))),
      "no forced-color-adjust in this engine",
    );

    const es = page.getByTestId("localized-steps");
    const checkAdjust = await es
      .locator('[data-item][data-index="0"] [data-indicator]')
      .evaluate((el) => getComputedStyle(el, "::before").forcedColorAdjust);
    expect(checkAdjust).toBe("none");

    const nextAdjust = await es
      .locator("button[data-next]")
      .evaluate((el) => getComputedStyle(el, "::before").forcedColorAdjust);
    expect(nextAdjust).toBe("none");
  });
});
