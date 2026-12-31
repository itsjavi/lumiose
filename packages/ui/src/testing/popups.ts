import { expect, test, type Locator } from "@playwright/test";
import { byId, ready, requireElement, type ActionOptions } from "./upgrade.ts";

const popupSelector = "dialog, [popover][role=dialog], [popover][role=menu]";

async function open(trigger: Locator, menu: boolean, keyboard: boolean): Promise<Locator> {
  const scripts = await ready(trigger);
  const page = trigger.page();
  const popover = await trigger.getAttribute("popovertarget");
  const id = popover ?? (await trigger.getAttribute("commandfor"));
  const context =
    !id && menu ? trigger.locator("xpath=ancestor-or-self::lu-context-menu[1]") : undefined;
  let popup: Locator;
  if (id) {
    await requireElement(
      trigger,
      "[popovertarget]:not([popovertargetaction=hide]), [command=show-modal]",
      "Expected a popup trigger",
    );
    popup = byId(page, id);
  } else if (context && (await context.count())) {
    if (!scripts) throw new Error("openMenu on a Context Menu needs JavaScript");
    popup = context.locator(":scope > lu-menu > [role=menu], :scope > * > lu-menu > [role=menu]");
  } else {
    throw new Error(
      menu
        ? `openMenu: the trigger has no popovertarget. Is ${trigger} a Menu.Trigger?`
        : `openPopup: expected a trigger with commandfor or popovertarget, got ${trigger}`,
    );
  }
  await expect(popup).toBeAttached();
  await requireElement(
    popup,
    menu ? "[role=menu]" : "dialog, [popover][role=dialog]",
    menu ? "openMenu: expected a popup with role=menu" : "openPopup: expected a dialog or popover",
  );
  if (!(await popup.isVisible())) {
    if (keyboard) await trigger.press(context ? "Shift+F10" : "Enter");
    else await trigger.click({ button: context ? "right" : "left" });
  }
  await expect(popup).toBeVisible();
  // Native modal dialogs make the trigger inert. Its server-rendered aria-expanded
  // stays false until an island updates it. Native no-script popovers use implicit state.
  const expanded =
    scripts && !context && (popover || (await popup.getAttribute("data-side")) !== null);
  if (expanded && (await trigger.getAttribute("aria-expanded")) !== null) {
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
  }
  return popup;
}

export function openPopup(
  trigger: Locator,
  { keyboard = false }: ActionOptions = {},
): Promise<Locator> {
  return test.step(`openPopup ${trigger}`, () => open(trigger, false, keyboard), { box: true });
}

export function openMenu(
  trigger: Locator,
  { keyboard = false }: ActionOptions = {},
): Promise<Locator> {
  return test.step(`openMenu ${trigger}`, () => open(trigger, true, keyboard), { box: true });
}

async function pressOutside(popup: Locator): Promise<void> {
  const page = popup.page();
  const box = await popup.boundingBox();
  const { width, height } =
    page.viewportSize() ??
    (await page.evaluate(() => ({ width: innerWidth, height: innerHeight })));
  if (box) {
    for (const x of [1, width - 2]) {
      for (const y of [1, height - 2]) {
        if (x < box.x || x >= box.x + box.width || y < box.y || y >= box.y + box.height) {
          await page.mouse.click(x, y);
          return;
        }
      }
    }
  }
  throw new Error("closePopup: no space outside the popup");
}

export function closePopup(
  popup: Locator,
  { by = "escape", keyboard = false }: ActionOptions & { by?: "escape" | "close" | "outside" } = {},
): Promise<void> {
  return test.step(
    `closePopup ${popup} by ${by}`,
    async () => {
      await ready(popup);
      await requireElement(popup, popupSelector, "closePopup: expected a dialog, popover or menu");
      await expect(popup).toBeVisible();
      const page = popup.page();
      const id = JSON.stringify(await popup.getAttribute("id"));
      const triggers = page.locator(
        `[command=show-modal][commandfor=${id}], [popovertarget=${id}]:not([popovertargetaction=hide])`,
      );
      const checkFocus = by !== "outside" && (await triggers.count()) > 0;
      if (by === "outside") {
        if (keyboard)
          throw new Error(
            "closePopup: an outside press needs a pointer. Use Escape with the keyboard.",
          );
        await pressOutside(popup);
      } else if (by === "close") {
        const close = popup
          .locator(
            `[command=close][commandfor=${id}], [popovertargetaction=hide][popovertarget=${id}]`,
          )
          .first();
        await expect(close, "closePopup: expected a Close part").toBeVisible();
        if (keyboard) await close.press("Enter");
        else await close.click();
      } else {
        await page.keyboard.press("Escape");
      }
      await expect(popup).toBeHidden();
      if (checkFocus) await expect(triggers.and(page.locator(":focus"))).toHaveCount(1);
    },
    { box: true },
  );
}
