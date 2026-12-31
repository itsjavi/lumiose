// Marquee (TASK-649): no-JS single-copy scrollable fallback, clone accessibility (aria-hidden,
// inert, stripped IDs, Tab never enters clones), Marquee.Toggle WCAG 2.2.2 Pause/Play (localized
// labels without aria-pressed), pauseOnInteraction (hover & focus-within without blocking Toggle),
// vertical orientation (side="top"/"bottom"), autoFill clone count, finite loopCount +
// onLoopComplete, island bind:paused + onPausedChange sync, prefers-reduced-motion: reduce
// fallback, RTL layout & non-mirrored Play icon, zero island runtime on SSR page, forced-colors,
// 320px reflow + >=24px targets + text spacing, and WCAG 2.2 AA axe in light & dark. TASK-662:
// pauseOnClick (click, tap, drag, interactive content), the focus-revealed Pause/Play button, and a
// keyboard-focused link staying in view at several loop positions, reversed, vertical and in RTL.
import { expect, test, type Page } from "@playwright/test";
import { axe, clipped, SCHEMES, smallTargets, TEXT_SPACING } from "./a11y.ts";
import { composition, entries } from "./composition.ts";

const rtl = (page: Page) => page.evaluate(() => (document.documentElement.dir = "rtl"));

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("renders a single-copy natively scrollable strip and hides Marquee.Toggle", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/marquee");
    const marquee = page.getByTestId("basic-marquee");
    const viewport = marquee.locator("[data-viewport]");

    await expect(marquee.locator("[data-content]")).toHaveCount(1);
    await expect(marquee.locator("[data-clone]")).toHaveCount(0);
    const toggle = marquee.locator("button[data-toggle]");
    await expect(toggle).toBeHidden();
    expect(
      await toggle.evaluate((button: HTMLButtonElement) => button.offsetWidth),
    ).toBeGreaterThanOrEqual(24);
    expect(await viewport.evaluate((el: HTMLElement) => el.offsetWidth)).toBeLessThan(
      await marquee.evaluate((el: HTMLElement) => el.offsetWidth),
    );
    await expect(marquee.getByRole("link", { name: "Northwind" })).toBeVisible();
    await expect(
      page.getByTestId("click-marquee").locator("button[data-focus-toggle]"),
    ).toBeHidden();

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

    // Nothing moves, so there is nothing to pause: no focus-revealed button, no click pause.
    const strip = page.getByTestId("click-marquee");
    await expect(strip.locator("button[data-focus-toggle]")).toBeHidden();
    await strip.getByText("News:").click({ force: true });
    await expect(strip).not.toHaveAttribute("data-user-paused", "");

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

    // A click on the strip does what the Toggle does.
    await marquee.locator("[data-viewport]").hover();
    await marquee.locator("[data-content]").first().getByText("Beta").click();
    await expect(pausedLine).toHaveText("paused: true");
    await expect(changesLine).toHaveText("changes: 2");
    await expect(toggle).toHaveAccessibleName("Play");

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

/** Seeks every loop animation of a strip to `fraction` of an iteration. */
function seek(page: Page, testId: string, fraction: number) {
  return page.evaluate(
    ({ id, at }) => {
      const host = document.querySelector(`[data-testid="${id}"]`)!;
      const animations = [...host.querySelectorAll("[data-content]")].flatMap((track) =>
        track.getAnimations(),
      );
      const duration = Number(animations[0]!.effect!.getComputedTiming().duration);
      for (const animation of animations) animation.currentTime = duration * (2 + at);
    },
    { id: testId, at: fraction },
  );
}

/** Where the focused element sits against its strip's viewport, and whether it takes a click. */
function focusedInView(page: Page) {
  return page.evaluate(() => {
    const focused = document.activeElement as HTMLElement;
    const viewport = focused.closest("lu-marquee")!.querySelector("[data-viewport]")!;
    const box = focused.getBoundingClientRect();
    const view = viewport.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return {
      name: focused.textContent!.trim(),
      inside:
        box.left >= view.left - 0.5 &&
        box.right <= view.right + 0.5 &&
        box.top >= view.top - 0.5 &&
        box.bottom <= view.bottom + 0.5,
      hit: hit !== null && focused.contains(hit),
    };
  });
}

test.describe("pauseOnClick", () => {
  test.use({ reducedMotion: "no-preference" });

  test("a click on the strip toggles a lasting pause; links and drags keep their meaning", async ({
    page,
  }) => {
    await page.goto("/marquee");
    const marquee = page.getByTestId("click-marquee");
    const viewport = marquee.locator("[data-viewport]");
    const text = marquee.locator("[data-content]").first().getByText("News:");
    // A second click at the same spot is a double-click, which leaves the pause alone.
    const other = marquee.locator("[data-content]").first().getByText("(updated hourly)");

    // Hovering holds the strip still for the click (pauseOnInteraction).
    await viewport.hover();
    await text.click();
    await expect(marquee).toHaveAttribute("data-user-paused", "");
    await page.locator("h1").hover();
    await expect(marquee).toHaveAttribute("data-paused", "");

    // Another click resumes at once, though the pointer is still over the strip.
    await other.click();
    await expect(marquee).not.toHaveAttribute("data-user-paused", "");
    await expect(marquee).not.toHaveAttribute("data-paused", "");

    // Hover pauses again once the pointer has left and come back; a click on a link follows it
    // and leaves the motion alone.
    await page.locator("h1").hover();
    await viewport.hover();
    await expect(marquee).toHaveAttribute("data-paused", "");
    await marquee.getByRole("link", { name: "Boreal" }).click();
    await expect(page).toHaveURL(/#click-boreal$/);
    await expect(marquee).not.toHaveAttribute("data-user-paused", "");

    // Clones are inert, so a click on a clone's link reaches the viewport: still no pause.
    const point = await page.evaluate(() => {
      const host = document.querySelector('[data-testid="click-marquee"]')!;
      for (const track of host.querySelectorAll("[data-content]")) {
        for (const animation of track.getAnimations()) {
          animation.currentTime = Number(animation.effect!.getComputedTiming().duration) * 2.85;
        }
      }
      const view = host.querySelector("[data-viewport]")!.getBoundingClientRect();
      const box = [...host.querySelectorAll("[data-clone] a")]
        .map((link) => link.getBoundingClientRect())
        .find((rect) => rect.left > view.left && rect.right < view.right)!;
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    });
    await page.mouse.click(point.x, point.y);
    await expect(marquee).not.toHaveAttribute("data-user-paused", "");

    // Dragging across the strip (to select text, say) does not toggle it.
    const box = (await viewport.boundingBox())!;
    await page.mouse.move(box.x + 10, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x + 80, box.y + box.height / 2, { steps: 4 });
    await page.mouse.up();
    await expect(marquee).not.toHaveAttribute("data-user-paused", "");

    // pauseOnClick={false}: no click pause and no focus-revealed button.
    const off = page.getByTestId("no-click-marquee");
    await off.locator("[data-viewport]").click();
    await expect(off).not.toHaveAttribute("data-user-paused", "");
    await expect(off.locator("button[data-focus-toggle]")).toHaveCount(0);
  });

  test.describe("on a touch screen", () => {
    test.use({ hasTouch: true });

    test("a tap pauses and the next resumes", async ({ page }) => {
      await page.goto("/marquee");
      const marquee = page.getByTestId("click-marquee");
      const text = marquee.locator("[data-content]").first().getByText("News:");
      const other = marquee.locator("[data-content]").first().getByText("(updated hourly)");
      // A tap does not hover: skip the wait for the moving text to settle.
      await text.tap({ force: true });
      await expect(marquee).toHaveAttribute("data-user-paused", "");
      await other.tap({ force: true });
      await expect(marquee).not.toHaveAttribute("data-user-paused", "");
      await expect(marquee).not.toHaveAttribute("data-paused", "");
    });
  });

  test("keyboard users reach a Pause button first, shown only while it has focus", async ({
    page,
  }) => {
    await page.goto("/marquee");
    const marquee = page.getByTestId("click-marquee");
    const button = marquee.locator("button[data-focus-toggle]");

    // Clipped to nothing, yet a full-size target, until focused.
    const hidden = await button.evaluate((el) => {
      const box = el.getBoundingClientRect();
      return { clip: getComputedStyle(el).clipPath, width: box.width, height: box.height };
    });
    expect(hidden.clip).toBe("inset(50%)");
    expect(hidden.width).toBeGreaterThanOrEqual(24);
    expect(hidden.height).toBeGreaterThanOrEqual(24);

    // Tab from the previous strip's Toggle: the button comes before the links.
    await page.getByTestId("basic-marquee").locator("button[data-toggle]").focus();
    await page.keyboard.press("Tab");
    await expect(button).toBeFocused();
    await expect(button).toHaveAccessibleName("Pause");
    await expect(button).toHaveCSS("clip-path", "none");
    const shown = await page.evaluate(() => {
      const el = document.activeElement!;
      const box = el.getBoundingClientRect();
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return { hit: hit === el || el.contains(hit), outline: getComputedStyle(el).outlineStyle };
    });
    expect(shown).toEqual({ hit: true, outline: "solid" });
    // Its focus does not pause the strip it controls.
    await expect(marquee).not.toHaveAttribute("data-paused", "");

    await page.keyboard.press("Enter");
    await expect(marquee).toHaveAttribute("data-user-paused", "");
    await expect(button).toHaveAccessibleName("Play");
    await expect(button).not.toHaveAttribute("aria-pressed");
    await page.keyboard.press("Space");
    await expect(marquee).not.toHaveAttribute("data-user-paused", "");

    await page.keyboard.press("Tab");
    await expect(marquee.getByRole("link", { name: "Alpine" })).toBeFocused();
    await expect(button).toHaveCSS("clip-path", "inset(50%)");

    // An author's Marquee.Toggle replaces it: hidden, so out of the tab order.
    await expect(
      page.getByTestId("basic-marquee").locator("button[data-focus-toggle]"),
    ).toBeHidden();
  });

  test("its labels follow lang", async ({ page }) => {
    await page.goto("/marquee");
    await page.getByTestId("click-marquee").evaluate((host) => host.setAttribute("lang", "es"));
    const button = page.getByTestId("click-marquee").locator("button[data-focus-toggle]");
    await expect(button).toHaveAccessibleName("Pausar");
  });
});

test.describe("a focused link stays in view", () => {
  test.use({ reducedMotion: "no-preference" });

  // doc-14 finding 4: at 80% of the loop, focusing the first link froze it outside the strip.
  test("focusing the first link at 80% of the loop shows it", async ({ page }) => {
    await page.goto("/marquee");
    await seek(page, "basic-marquee", 0.8);
    await page.locator("#marquee-item-a").focus();
    await expect(page.getByTestId("basic-marquee")).toHaveAttribute("data-paused", "");
    expect(await focusedInView(page)).toEqual({ name: "Northwind", inside: true, hit: true });
  });

  const cases = [
    { testId: "click-marquee", dir: "ltr" },
    { testId: "click-marquee", dir: "rtl" },
    { testId: "reverse-marquee", dir: "ltr" },
    { testId: "reverse-marquee", dir: "rtl" },
    { testId: "vertical-links-marquee", dir: "ltr" },
  ];
  for (const { testId, dir } of cases) {
    test(`Tab through ${testId} (${dir}) at several loop positions`, async ({ page }) => {
      await page.goto("/marquee");
      if (dir === "rtl") await rtl(page);
      const marquee = page.getByTestId(testId);
      const links = marquee.locator("[data-content]:not([data-clone]) a");
      const count = await links.count();
      for (const fraction of [0.1, 0.4, 0.65, 0.9]) {
        // Start from the focus-revealed button, whose focus leaves the strip running.
        await marquee.locator("button[data-focus-toggle]").focus();
        await expect(marquee).not.toHaveAttribute("data-paused", "");
        for (let i = 0; i < count; i++) {
          await seek(page, testId, (fraction + i * 0.2) % 1);
          await page.keyboard.press("Tab");
          await expect(links.nth(i)).toBeFocused();
          await expect(marquee).toHaveAttribute("data-paused", "");
          const view = await focusedInView(page);
          expect(view, `${fraction} ${view.name}`).toMatchObject({ inside: true, hit: true });
        }
      }
    });
  }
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

      // The focus-revealed button, shown over the strip.
      await page.keyboard.press("Tab");
      await expect(
        page.getByTestId("click-marquee").locator("button[data-focus-toggle]"),
      ).toBeFocused();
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
      const focusIcon = await page
        .getByTestId("click-marquee")
        .locator("button[data-focus-toggle]")
        .evaluate((el) => getComputedStyle(el, "::before").forcedColorAdjust);
      expect(focusIcon).toBe("none");
    }

    const edgeDisplay = await marquee
      .locator("[data-edge]")
      .first()
      .evaluate((el) => getComputedStyle(el).display);
    expect(edgeDisplay).toBe("none");
  });
});

test.describe("interactive headlines", () => {
  test.use({ reducedMotion: "no-preference" });

  composition("focus and click links in a moving strip", "/marquee/island", async (page, state) => {
    const form = page.getByRole("form", { name: "Headlines" });
    const local = form.getByRole("checkbox", { name: "Local news" });
    const marquee = page.getByTestId("island-marquee");
    await local.focus();
    if (state === "updated") await page.keyboard.press("Space");
    const prefix = state === "updated" ? "Local " : "";
    const values = state === "updated" ? [["local", "on"]] : [];
    expect(await entries(form)).toEqual(values);
    if (state !== "server") {
      await expect(marquee.locator("[data-clone]").first()).toBeAttached();
      await seek(page, "island-marquee", 0.8);
    }
    for (const name of ["Alpha", "Gamma"]) {
      await page.keyboard.press("Tab");
      await expect(marquee.getByRole("link", { name: prefix + name })).toBeFocused();
      await expect
        .poll(() => focusedInView(page))
        .toEqual({ name: prefix + name, inside: true, hit: true });
    }
    await marquee.getByRole("link", { name: prefix + "Gamma" }).click();
    await expect(page).toHaveURL(state === "updated" ? /#local-gamma$/ : /#gamma$/);
    await expect(marquee).not.toHaveAttribute("data-user-paused", "");
    expect(await entries(form)).toEqual(values);
  });
});
