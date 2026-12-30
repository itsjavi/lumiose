// Marquee (TASK-649): no-JS single-copy scrollable fallback, clone accessibility (aria-hidden,
// inert, stripped IDs, Tab never enters clones), Marquee.Toggle WCAG 2.2.2 Pause/Play (localized
// labels without aria-pressed), pauseOnInteraction (hover & focus-within without blocking Toggle),
// vertical orientation (side="top"/"bottom"), autoFill clone count, finite loopCount +
// onLoopComplete, island bind:paused + onPausedChange sync, prefers-reduced-motion: reduce
// fallback, RTL layout & non-mirrored Play icon, zero island runtime on SSR page, forced-colors,
// 320px reflow + >=24px targets + text spacing, and WCAG 2.2 AA axe in light & dark.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";

const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders a single-copy natively scrollable strip and hides Marquee.Toggle", async ({
    page,
  }) => {
    await page.goto("/marquee");
    const marquee = page.getByTestId("basic-marquee");
    const viewport = marquee.locator("[data-viewport]");

    await expect(marquee.locator("[data-content]")).toHaveCount(1);
    await expect(marquee.locator("[data-clone]")).toHaveCount(0);
    await expect(marquee.locator("button[data-toggle]")).toBeHidden();
    await expect(marquee.getByRole("link", { name: "Northwind" })).toBeVisible();

    const overflowX = await viewport.evaluate((el) => getComputedStyle(el).overflowX);
    expect(overflowX).toBe("auto");
  });
});

test.describe("Marquee", () => {
  // ui-e2e sets reducedMotion: "reduce" globally; opt into motion to verify scrolling & clones.
  test.use({ reducedMotion: "no-preference" });

  test("marks cloned tracks aria-hidden and inert, strips duplicate IDs, and keeps Tab out of clones", async ({
    page,
  }) => {
    await page.goto("/marquee");
    const marquee = page.getByTestId("basic-marquee");
    const clones = marquee.locator("[data-content][data-clone]");
    await expect(clones.first()).toHaveAttribute("aria-hidden", "true");
    await expect(clones.first()).toHaveAttribute("inert", "");

    // Stripped IDs: each item ID exists exactly once in the document.
    await expect(page.locator("#marquee-item-a")).toHaveCount(1);
    await expect(page.locator("#marquee-item-b")).toHaveCount(1);

    // Tabbing from the first primary link moves through primary links and Toggle, never into a clone.
    await page.locator("#marquee-item-a").focus();
    const visited: { text: string; inClone: boolean }[] = [];
    for (let i = 0; i < 6; i++) {
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        return {
          text: el?.getAttribute("aria-label") ?? el?.textContent?.trim() ?? "",
          inClone: el?.closest("[data-clone]") !== null,
        };
      });
      visited.push(info);
      if (info.text === "Pause") break;
      await page.keyboard.press("Tab");
    }
    expect(visited.every((entry) => !entry.inClone)).toBe(true);
    expect(visited.map((entry) => entry.text)).toEqual([
      "Northwind",
      "Contoso",
      "Fabrikam",
      "Tailspin",
      "Pause",
    ]);
  });

  test("toggles pause/play via Marquee.Toggle with localized labels and without aria-pressed", async ({
    page,
  }) => {
    await page.goto("/marquee");
    const marquee = page.getByTestId("basic-marquee");
    const toggle = marquee.locator("button[data-toggle]");
    const track = marquee.locator("[data-content]").first();

    await expect(toggle).toHaveAccessibleName("Pause");
    await expect(toggle).not.toHaveAttribute("aria-pressed");
    expect(await track.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("running");

    await toggle.click();
    await expect(marquee).toHaveAttribute("data-paused", "");
    await expect(marquee).toHaveAttribute("data-user-paused", "");
    await expect(toggle).toHaveAccessibleName("Play");
    await expect(toggle).not.toHaveAttribute("aria-pressed");
    expect(await track.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("paused");

    await toggle.click();
    await expect(marquee).not.toHaveAttribute("data-user-paused", "");
    await expect(marquee).not.toHaveAttribute("data-paused", "");
    await expect(toggle).toHaveAccessibleName("Pause");
    expect(await track.evaluate((el) => getComputedStyle(el).animationPlayState)).toBe("running");

    // Localized Spanish toggle swaps "Pausar" <-> "Reproducir".
    const es = page.getByTestId("localized-marquee");
    const esToggle = es.locator("button[data-toggle]");
    await expect(esToggle).toHaveAccessibleName("Pausar");
    await esToggle.click();
    await expect(esToggle).toHaveAccessibleName("Reproducir");
    await expect(esToggle).not.toHaveAttribute("aria-pressed");
  });

  test("pauses on hover and focus-within inside Viewport and resumes when interaction ends", async ({
    page,
  }) => {
    await page.goto("/marquee");
    const marquee = page.getByTestId("basic-marquee");
    const viewport = marquee.locator("[data-viewport]");
    const toggle = marquee.locator("button[data-toggle]");

    // Hovering viewport pauses effectively without flipping user-paused or Toggle label.
    await viewport.hover();
    await expect(marquee).toHaveAttribute("data-paused", "");
    await expect(marquee).not.toHaveAttribute("data-user-paused", "");
    await expect(toggle).toHaveAccessibleName("Pause");

    // Moving pointer away resumes.
    await page.locator("h1").hover();
    await expect(marquee).not.toHaveAttribute("data-paused", "");

    // Focusing an item link pauses; tabbing out to Toggle clears interaction pause.
    await page.locator("#marquee-item-a").focus();
    await expect(marquee).toHaveAttribute("data-paused", "");
    await expect(marquee).not.toHaveAttribute("data-user-paused", "");

    await toggle.focus();
    await expect(marquee).not.toHaveAttribute("data-paused", "");
  });

  test("supports vertical orientation, autoFill clone count, and finite loopCount", async ({
    page,
  }) => {
    await page.goto("/marquee");

    // Vertical top vs bottom
    const top = page.getByTestId("vertical-top-marquee");
    await expect(top).toHaveAttribute("data-orientation", "vertical");
    await expect(top).toHaveAttribute("data-side", "top");
    const topAnim = await top
      .locator("[data-content]")
      .first()
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return { name: style.animationName, direction: style.animationDirection };
      });
    expect(topAnim).toEqual({ name: "lu-marquee-y", direction: "normal" });

    const bottom = page.getByTestId("vertical-bottom-marquee");
    await expect(bottom).toHaveAttribute("data-orientation", "vertical");
    const bottomAnim = await bottom
      .locator("[data-content]")
      .first()
      .evaluate((el) => {
        const style = getComputedStyle(el);
        return { name: style.animationName, direction: style.animationDirection };
      });
    expect(bottomAnim).toEqual({ name: "lu-marquee-y", direction: "reverse" });

    // autoFill with a single short badge inside a wide viewport creates multiple clones.
    const autoFill = page.getByTestId("autofill-marquee");
    const cloneCount = await autoFill.locator("[data-clone]").count();
    expect(cloneCount).toBeGreaterThanOrEqual(2);

    // Finite loopCount=1 completes and sets data-complete.
    const finite = page.getByTestId("finite-marquee");
    await expect(finite).toHaveAttribute("data-complete", "", { timeout: 5000 });
    await expect(finite).toHaveAttribute("data-paused", "");
  });

  test("stops animation, removes clones, and enables native scrolling under prefers-reduced-motion: reduce", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/marquee");

    const marquee = page.getByTestId("basic-marquee");
    await expect(marquee).toHaveAttribute("data-reduced-motion", "");
    await expect(marquee.locator("[data-clone]")).toHaveCount(0);
    await expect(marquee.locator("button[data-toggle]")).toBeHidden();

    const style = await marquee.evaluate((host) => {
      const vp = host.querySelector("[data-viewport]")!;
      const content = host.querySelector("[data-content]")!;
      return {
        overflowX: getComputedStyle(vp).overflowX,
        animationName: getComputedStyle(content).animationName,
      };
    });
    expect(style).toEqual({ overflowX: "auto", animationName: "none" });
  });

  test("mirrors layout and animation direction in RTL while keeping Play icon unmirrored", async ({
    page,
  }) => {
    await page.goto("/marquee");
    await rtl(page);

    const marquee = page.getByTestId("basic-marquee");
    const viewport = marquee.locator("[data-viewport]");
    const toggle = marquee.locator("button[data-toggle]");

    const viewportBox = (await viewport.boundingBox())!;
    const toggleBox = (await toggle.boundingBox())!;
    expect(toggleBox.x).toBeLessThan(viewportBox.x);

    const animName = await marquee
      .locator("[data-content]")
      .first()
      .evaluate((el) => getComputedStyle(el).animationName);
    expect(animName).toBe("lu-marquee-x-rtl");

    await toggle.click();
    const playScale = await toggle.evaluate((el) => getComputedStyle(el, "::before").scale);
    expect(playScale).toBe("none");
  });

  test("syncs bind:paused, onPausedChange, and onLoopComplete inside an island", async ({
    page,
  }) => {
    await page.goto("/marquee/island");
    const marquee = page.getByTestId("island-marquee");
    const toggle = marquee.locator("button[data-toggle]");
    const pausedLine = page.getByTestId("island-paused");
    const changesLine = page.getByTestId("island-changes");
    const completionsLine = page.getByTestId("island-completions");

    await expect(pausedLine).toHaveText("paused: false");
    await expect(changesLine).toHaveText("changes: 0");

    // External signal pauses the marquee and flips Toggle to "Play".
    await page.getByRole("button", { name: "Toggle signal" }).click();
    await expect(pausedLine).toHaveText("paused: true");
    await expect(marquee).toHaveAttribute("data-user-paused", "");
    await expect(toggle).toHaveAccessibleName("Play");

    // Clicking Marquee.Toggle updates the bound signal and fires onPausedChange.
    await toggle.click();
    await expect(pausedLine).toHaveText("paused: false");
    await expect(changesLine).toHaveText("changes: 1");
    await expect(toggle).toHaveAccessibleName("Pause");

    // Finite loop marquee fires onLoopComplete in the island. Its one loop can end before the
    // island hydrates, unheard (the dev server is slow to), so replay it with its Toggle.
    const finite = page.getByTestId("island-finite-marquee");
    await expect(finite).toHaveAttribute("data-complete", "", { timeout: 5000 });
    const before = Number((await completionsLine.textContent())!.replace("completions: ", ""));
    await finite.locator("button[data-toggle]").click();
    await expect(completionsLine).toHaveText(`completions: ${before + 1}`, { timeout: 5000 });
  });

  test("a server-rendered page loads Marquee's client script and no island runtime", async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name === "dev", "the dev server always loads Vite's client");
    const scripts: string[] = [];
    page.on("request", (request) => {
      if (request.resourceType() === "script") scripts.push(new URL(request.url()).pathname);
    });
    await page.goto("/marquee");
    await expect(page.locator("script[data-l-islands]")).toHaveCount(0);
    expect(scripts.some((script) => /\/marquee\.script-[\w-]+\.js$/.test(script))).toBe(true);
    for (const script of scripts) {
      expect(script).toMatch(/\/(marquee\.script|labels)-/);
    }
  });
});

test.describe("WCAG 2.2 AA with the default theme", () => {
  test.use({ reducedMotion: "no-preference" });

  for (const scheme of SCHEMES) {
    test(`axe passes on running, paused, and island views (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/marquee");
      expect(await axe(page)).toEqual([]);

      await page.getByTestId("basic-marquee").locator("button[data-toggle]").click();
      await expect(page.getByTestId("basic-marquee")).toHaveAttribute("data-user-paused", "");
      expect(await axe(page)).toEqual([]);

      await page.goto("/marquee/island");
      expect(await axe(page)).toEqual([]);
    });
  }

  test("targets are at least 24px and reflows cleanly at 320px with text spacing", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/marquee");
    expect(await smallTargets(page.locator("main"))).toEqual([]);

    await page.addStyleTag({ content: TEXT_SPACING });
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(wide).toBeLessThanOrEqual(0);

    // Under reduced motion, viewports scroll natively so nothing in main is clipped.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/marquee");
    await page.addStyleTag({ content: TEXT_SPACING });
    expect(await clipped(page.locator("main"))).toEqual([]);
  });

  test("keeps icon masks visible and hides decorative edges in forced colors", async ({ page }) => {
    await page.emulateMedia({ forcedColors: "active" });
    await page.goto("/marquee");
    const active = await page.evaluate(() => matchMedia("(forced-colors: active)").matches);
    test.skip(!active, "no forced-colors emulation in this engine");

    const marquee = page.getByTestId("basic-marquee");
    // WebKit has no forced-color-adjust; it maps colours without it.
    if (await page.evaluate(() => CSS.supports("forced-color-adjust", "none"))) {
      const adjust = await marquee
        .locator("button[data-toggle]")
        .evaluate((el) => getComputedStyle(el, "::before").forcedColorAdjust);
      expect(adjust).toBe("none");
    }

    const edgeDisplay = await marquee
      .locator("[data-edge]")
      .first()
      .evaluate((el) => getComputedStyle(el).display);
    expect(edgeDisplay).toBe("none");
  });
});
