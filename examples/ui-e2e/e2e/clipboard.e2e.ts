// Clipboard (TASK-644): no-JS selectable readonly input fallback, copy from value/Input and
// target (<pre><code> via Invoker Commands), failure state on clipboard rejection, repeat-click
// timer reset without disabling trigger, external role="status" announcements with VoiceOver
// repeat disambiguation, localized labels, island bind:value + onStatusChange, RTL, 320px reflow,
// forced colors, and WCAG 2.2 AA axe checks in light and dark.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

/**
 * Waits for /clipboard/island to hydrate: Rotate token answers. The server HTML already shows the
 * initial token, so nothing else tells. Setting a fixed token keeps repeated clicks harmless.
 */
async function hydrated(page: Page) {
  await expect(async () => {
    await page.getByRole("button", { name: "Rotate token" }).click({ timeout: 250 });
    await expect(page.getByLabel("Deploy token")).toHaveValue("tok_rotated_999", { timeout: 250 });
  }).toPass();
}

async function stubClipboard(page: Page, mode: "resolve" | "reject" = "resolve") {
  await page.evaluate((behavior) => {
    const writes: string[] = [];
    (window as unknown as { copiedLog?: string[] }).copiedLog = writes;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          if (behavior === "reject") {
            throw new DOMException("Permission denied", "NotAllowedError");
          }
          writes.push(text);
        },
      },
    });
  }, mode);
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("keeps Clipboard.Input selectable and hides Clipboard.Trigger", async ({ page }) => {
    await page.goto("/clipboard");
    const input = page.getByLabel("Install command", { exact: true });
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute("readonly", "");
    await expect(input).toHaveValue("pnpm add @lumiose/ui");
    const trigger = page.getByTestId("input-clipboard").locator("button[data-trigger]");
    await expect(trigger).toBeHidden();
  });
});

test.describe("Clipboard", () => {
  test("copies from Clipboard.Input, keeps trigger enabled, announces in external role=status, and resets timer on repeat clicks", async ({
    page,
  }) => {
    await page.goto("/clipboard");
    await stubClipboard(page, "resolve");

    const root = page.getByTestId("input-clipboard");
    const trigger = root.getByRole("button", { name: "Copy" });
    const live = root.locator('> [role="status"][data-live]');

    // Live region exists outside the button before clicking.
    await expect(live).toHaveCount(1);
    expect(await live.evaluate((el) => el.closest("button"))).toBeNull();

    await trigger.click();
    await expect(root).toHaveAttribute("data-copied", "");
    await expect(trigger).toBeEnabled();
    await expect(live).toHaveText("Copied");
    expect(
      await page.evaluate(() => (window as unknown as { copiedLog: string[] }).copiedLog),
    ).toEqual(["pnpm add @lumiose/ui"]);

    // Repeat click before 400ms timeout resets the timer and appends \u00A0 for VoiceOver.
    await page.waitForTimeout(250);
    await trigger.click();
    await expect(trigger).toBeEnabled();
    expect(await live.textContent()).toBe("Copied\u00A0");

    // 250ms after second click (500ms after first): still copied because timer reset!
    await page.waitForTimeout(250);
    await expect(root).toHaveAttribute("data-copied", "");

    // After full second timeout, resets to idle and clears status text.
    await expect(root).not.toHaveAttribute("data-copied", "", { timeout: 1000 });
    await expect(live).toHaveText("");
  });

  test("copies from target <pre><code> via Invoker Commands with zero trigger width jump", async ({
    page,
  }) => {
    await page.goto("/clipboard");
    await stubClipboard(page, "resolve");

    const root = page.getByTestId("target-clipboard");
    const trigger = root.locator("button[data-trigger]");
    await expect(trigger).toHaveAttribute("command", "--copy");
    await expect(trigger).toHaveAttribute("commandfor", "install-snippet");

    const before = (await trigger.boundingBox())!;
    await trigger.click();
    await expect(root).toHaveAttribute("data-copied", "");
    const after = (await trigger.boundingBox())!;

    expect(Math.abs(after.width - before.width)).toBeLessThanOrEqual(0.5);
    expect(
      await page.evaluate(() => (window as unknown as { copiedLog: string[] }).copiedLog),
    ).toEqual(["npx create-lumiose my-app"]);
    await expect(root.locator("[data-indicator-copied]")).toBeVisible();
    await expect(root.locator("[data-indicator-idle]")).toBeHidden();
  });

  test("enters data-failed when clipboard rejects, keeps trigger enabled, and supports localized labels", async ({
    page,
  }) => {
    await page.goto("/clipboard");
    await stubClipboard(page, "reject");

    const esRoot = page.getByTestId("localized-clipboard");
    const esTrigger = esRoot.getByRole("button", { name: "Copiar" });
    const esStatus = page.getByTestId("localized-status");

    await esTrigger.click();
    await expect(esRoot).toHaveAttribute("data-failed", "");
    await expect(esRoot).not.toHaveAttribute("data-copied", "");
    await expect(esTrigger).toBeEnabled();
    await expect(esStatus).toHaveText("Error al copiar");

    // Explicit Clipboard.Status takes the role of the [data-live] region away.
    await expect(esRoot.locator('[role="status"][data-live]')).toHaveCount(0);

    await expect(esRoot).not.toHaveAttribute("data-failed", "", { timeout: 1000 });
    await expect(esStatus).toHaveText("");

    // Target indicator also shows failed slot when clipboard rejects.
    const targetRoot = page.getByTestId("target-clipboard");
    await targetRoot.locator("button[data-trigger]").click();
    await expect(targetRoot).toHaveAttribute("data-failed", "");
    await expect(targetRoot.locator("[data-indicator-failed]")).toBeVisible();
  });

  test("focusing the input thickens the outer frame; focusing the trigger rings only the button", async ({
    page,
  }) => {
    await page.goto("/clipboard");
    const root = page.getByTestId("input-clipboard");
    const control = root.locator("[data-control]");
    const input = root.locator("input[data-input]");
    const trigger = root.locator("button[data-trigger]");

    await input.focus();
    const inputState = await control.evaluate((el) => ({
      controlOutline: getComputedStyle(el).outlineStyle,
      inputOutline: getComputedStyle(el.querySelector("input")!).outlineStyle,
    }));
    expect(inputState).toEqual({ controlOutline: "solid", inputOutline: "none" });

    await trigger.focus();
    const triggerState = await control.evaluate((el) => ({
      controlOutline: getComputedStyle(el).outlineStyle,
      buttonOutline: getComputedStyle(el.querySelector("button")!).outlineStyle,
    }));
    expect(triggerState).toEqual({ controlOutline: "none", buttonOutline: "solid" });
  });

  test("syncs bind:value, Clipboard.Value, and onStatusChange cleanly inside an island", async ({
    page,
  }) => {
    // The island hydrates the server's nodes: a mismatch (LUM4006) would render it afresh.
    await page.addInitScript(() =>
      document.addEventListener("DOMContentLoaded", () => {
        (window as unknown as { serverRoot?: Element }).serverRoot = document.querySelector(
          '[data-testid="island-clipboard"]',
        )!;
      }),
    );
    await page.goto("/clipboard/island");
    await stubClipboard(page, "resolve");

    const input = page.getByLabel("Deploy token");
    const valueLine = page.getByTestId("island-value");
    const statusLine = page.getByTestId("island-status");

    await expect(input).toHaveValue("tok_initial_123");
    await expect(valueLine).toContainText("tok_initial_123");
    await expect(statusLine).toHaveText("status: idle");

    await hydrated(page);
    await expect(input).toHaveValue("tok_rotated_999");
    await expect(valueLine).toContainText("tok_rotated_999");
    expect(
      await page.evaluate(
        () => (window as unknown as { serverRoot: Element }).serverRoot.isConnected,
      ),
    ).toBe(true);

    await page.getByTestId("island-clipboard").getByRole("button", { name: "Copy" }).click();
    await expect(statusLine).toHaveText("status: copied");
    expect(
      await page.evaluate(() => (window as unknown as { copiedLog: string[] }).copiedLog),
    ).toEqual(["tok_rotated_999"]);
    await expect(statusLine).toHaveText("status: idle", { timeout: 1000 });
  });

  test("mirrors the trigger cleanly to the inline-end side in RTL", async ({ page }) => {
    await page.goto("/clipboard");
    await rtl(page);
    const root = page.getByTestId("input-clipboard");
    const inputBox = (await root.locator("input[data-input]").boundingBox())!;
    const triggerBox = (await root.locator("button[data-trigger]").boundingBox())!;
    expect(triggerBox.x).toBeLessThan(inputBox.x);
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  for (const scheme of SCHEMES) {
    test(`axe passes on the page and island (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/clipboard");
      expect(await axe(page)).toEqual([]);

      await stubClipboard(page, "resolve");
      await page.getByTestId("input-clipboard").getByRole("button", { name: "Copy" }).click();
      await expect(page.getByTestId("input-clipboard")).toHaveAttribute("data-copied", "");
      expect(await axe(page)).toEqual([]);

      await page.goto("/clipboard/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("targets are at least 24px and reflows cleanly at 320px with text spacing", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/clipboard");
    expect(await smallTargets(page.locator("main"))).toEqual([]);
    await page.addStyleTag({ content: TEXT_SPACING });
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(wide).toBeLessThanOrEqual(0);
    expect(await clipped(page.locator("main"))).toEqual([]);
  });

  test("keeps icon masks visible in forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
    await page.goto("/clipboard");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");
    // WebKit has no forced-color-adjust; it maps colours without it.
    test.skip(
      !(await page.evaluate(() => CSS.supports("forced-color-adjust", "none"))),
      "no forced-color-adjust in this engine",
    );
    const adjust = await page
      .getByTestId("input-clipboard")
      .locator("button[data-trigger]")
      .evaluate((el) => getComputedStyle(el, "::before").forcedColorAdjust);
    expect(adjust).toBe("none");
  });
});
