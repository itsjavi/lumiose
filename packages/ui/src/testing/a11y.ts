import { expect, test, type Locator, type Page } from "@playwright/test";
import { ready, scriptsEnabled } from "./upgrade.ts";

export const WCAG_AA_TAGS: readonly string[] = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
  "wcag22aa",
];

export interface AccessibleOptions {
  exclude?: string[];
  disableRules?: string[];
  colorSchemes?: ("light" | "dark")[];
}

async function loadAxe() {
  try {
    return (await import("@axe-core/playwright")).default;
  } catch (error) {
    throw new Error(
      "expectAccessible needs @axe-core/playwright: pnpm add -D @axe-core/playwright",
      { cause: error },
    );
  }
}

async function analyze(page: Page, scope: string | undefined, options: AccessibleOptions) {
  const AxeBuilder = await loadAxe();
  const axe = new AxeBuilder({ page }).withTags([...WCAG_AA_TAGS]);
  if (scope) axe.include(scope);
  for (const selector of options.exclude ?? []) axe.exclude(selector);
  if (options.disableRules?.length) axe.disableRules(options.disableRules);
  // A paused animation or an infinite spinner will never finish.
  await page.evaluate(async () => {
    const running = document
      .getAnimations()
      .filter(
        (animation) =>
          animation.playState === "running" &&
          animation.playbackRate !== 0 &&
          Number.isFinite(animation.effect?.getComputedTiming().endTime),
      );
    await Promise.allSettled(running.map((animation) => animation.finished));
  });
  const results = await axe.analyze();
  const lines = (rules: typeof results.violations) =>
    rules.flatMap((rule) =>
      rule.nodes.map((node) => {
        const why = (node.failureSummary ?? rule.help).replace(/\s+/g, " ");
        return `${rule.id}: ${node.target.join(" ")}: ${why} (${rule.helpUrl})`;
      }),
    );
  const review = lines(results.incomplete);
  if (review.length)
    test.info().annotations.push({ type: "axe needs review", description: review.join("\n") });
  if (results.violations.length) {
    await test.info().attach("axe-results.json", {
      body: JSON.stringify(results),
      contentType: "application/json",
    });
  }
  return lines(results.violations);
}

/** Run axe against the whole page or just the located subtree. */
export function expectAccessible(
  target: Page | Locator,
  options: AccessibleOptions = {},
): Promise<void> {
  return test.step(
    `expectAccessible ${target}`,
    async () => {
      const locator = "page" in target ? target : undefined;
      const page = "page" in target ? target.page() : target;
      if (!(await (locator ? ready(locator) : scriptsEnabled(page)))) {
        throw new Error("expectAccessible needs JavaScript");
      }
      const schemes = options.colorSchemes;
      const previous = schemes?.length
        ? await page.evaluate(() =>
            matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light",
          )
        : undefined;
      const marker = `data-lu-axe-${crypto.randomUUID()}`;
      const failures: string[] = [];
      try {
        await locator?.evaluate((el, attr) => el.setAttribute(attr, ""), marker);
        for (const colorScheme of schemes?.length ? schemes : [undefined]) {
          if (colorScheme) await page.emulateMedia({ colorScheme });
          const lines = await analyze(page, locator ? `[${marker}]` : undefined, options);
          failures.push(...lines.map((line) => (colorScheme ? `${colorScheme}: ${line}` : line)));
        }
      } finally {
        if (locator)
          await page.locator(`[${marker}]`).evaluateAll((els, attr) => {
            for (const el of els) el.removeAttribute(attr);
          }, marker);
        if (previous) await page.emulateMedia({ colorScheme: previous });
      }
      expect(failures.length, failures.join("\n")).toBe(0);
    },
    { box: true },
  );
}
