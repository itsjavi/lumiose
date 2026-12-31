import { expect, test, type Locator, type Page } from "@playwright/test";

export interface ActionOptions {
  keyboard?: boolean;
}

export async function scriptsEnabled(page: Page): Promise<boolean> {
  // Playwright can still evaluate in a browser with page scripts disabled.
  return page
    .evaluate(() => !matchMedia("(scripting: none)").matches)
    .catch((error) => {
      if (/javascript.*disabled|script execution.*disabled/i.test(String(error))) return false;
      throw error;
    });
}

/** Also tells actions whether they can rely on the client script. */
export async function ready(locator: Locator): Promise<boolean> {
  await expect(locator).toBeAttached();
  const page = locator.page();
  if (!(await scriptsEnabled(page))) return false;
  const components = locator.locator("xpath=ancestor-or-self::*[starts-with(local-name(), 'lu-')]");
  await expect(
    components.and(page.locator(":not(:defined)")),
    "The component's script has not upgraded it",
  ).toHaveCount(0);
  return true;
}

/** Waits for the custom elements around the locator, unless page scripts are off. */
export function waitForUpgrade(locator: Locator): Promise<void> {
  return test.step(
    `waitForUpgrade ${locator}`,
    async () => {
      await ready(locator);
    },
    { box: true },
  );
}

export function byId(page: Page, id: string): Locator {
  return page.locator(`[id=${JSON.stringify(id)}]`);
}

export async function requireElement(
  locator: Locator,
  selector: string,
  message: string,
): Promise<void> {
  if (!(await locator.and(locator.page().locator(selector)).count())) {
    const tag = await locator.evaluate((element) => element.localName);
    throw new Error(`${message}, got <${tag}> at ${locator}`);
  }
}
