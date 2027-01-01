import { expect, test, type Locator } from "@playwright/test";
import { openMenu } from "./popups.ts";
import { byId, ready, requireElement, scriptsEnabled, type ActionOptions } from "./upgrade.ts";

type Name = string | RegExp;
type MenuPath = [Name, ...Name[]];

async function reachItem(menu: Locator, item: Locator): Promise<void> {
  const page = menu.page();
  await page.keyboard.press("Home");
  const count = await menu.locator("[role^=menuitem]:visible").count();
  for (let i = 0; i < count && !(await item.and(page.locator(":focus")).count()); i++) {
    await page.keyboard.press("ArrowDown");
  }
  await expect(item).toBeFocused();
}

/** Follow submenu names in order. An optional final argument selects keyboard input. */
export function chooseMenuItem(
  trigger: Locator,
  ...path: MenuPath | [...MenuPath, ActionOptions]
): Promise<void> {
  const last = path.at(-1);
  const options = typeof last === "object" && !(last instanceof RegExp) ? last : undefined;
  const names = [...path].filter(
    (part): part is Name => typeof part === "string" || part instanceof RegExp,
  );
  return test.step(
    `chooseMenuItem ${names.join(" › ")}`,
    async () => {
      let menu = await openMenu(trigger, options);
      const scripts = await scriptsEnabled(menu.page());
      for (const [index, name] of names.entries()) {
        const match = { name, exact: true };
        const item = menu
          .getByRole("menuitem", match)
          .or(menu.getByRole("menuitemcheckbox", match))
          .or(menu.getByRole("menuitemradio", match));
        await expect(item).toBeVisible();
        await expect(item).toBeEnabled();
        // Native links still take Enter without the script. Tab can skip links
        // depending on the operating system's keyboard navigation settings.
        if (options?.keyboard && scripts) await reachItem(menu, item);
        if (index < names.length - 1) {
          menu = await openMenu(item, options);
          continue;
        }
        const role = await item.getAttribute("role");
        const checked = await item.getAttribute("aria-checked");
        if (!scripts && !(await item.getAttribute("href"))) {
          throw new Error("chooseMenuItem on a menu action needs JavaScript");
        }
        if (options?.keyboard) await item.press("Enter");
        else await item.click();
        if (role === "menuitem") {
          if (scripts) await expect(menu).toBeHidden();
        } else {
          await expect(item).toHaveAttribute(
            "aria-checked",
            String(role === "menuitemradio" || checked !== "true"),
          );
        }
      }
    },
    { box: true },
  );
}

async function chooseNative(select: Locator, name: Name, keyboard: boolean): Promise<void> {
  // WebKit can copy every option into the trigger, including its name and checked state.
  const options = select.locator("option:not(selectedcontent *)");
  const option = options.and(
    select.getByRole("option", { name, exact: true, includeHidden: true }),
  );
  await expect(option).toBeAttached();
  await expect(option).toBeEnabled();
  // A customizable Select can drop the label attribute on focus to display rich content.
  const index = await option.evaluate((el) => (el as HTMLOptionElement).index);
  if (!keyboard) {
    await select.selectOption({ index });
    return;
  }
  const { picker, steps } = await select.evaluate((element, position) => {
    const el = element as HTMLSelectElement;
    return {
      picker: !el.multiple && getComputedStyle(el).appearance === "base-select",
      steps: Array.from(el.options)
        .slice(0, position)
        .filter((o) => !o.matches(":disabled, [hidden]")).length,
    };
  }, index);
  const keys = select.page().keyboard;
  await select.focus();
  if (picker) await keys.press("Space");
  await keys.press("Home");
  for (let i = 0; i < steps; i++) await keys.press("ArrowDown");
  if (picker) await keys.press("Enter");
  await expect(option).toHaveJSProperty("selected", true);
  await expect(options.and(select.locator(":checked"))).toHaveCount(1);
}

async function pressOption(input: Locator, list: Locator, id: string): Promise<void> {
  const count = await list.getByRole("option").count();
  for (let i = 0; i < count && (await input.getAttribute("aria-activedescendant")) !== id; i++) {
    await input.press("ArrowDown");
  }
  await expect(input).toHaveAttribute("aria-activedescendant", id);
  await input.press("Enter");
}

/** Select an option by accessible name, typing a separate search query if supplied. */
export function chooseOption(
  control: Locator,
  label: Name,
  { query, keyboard = false }: ActionOptions & { query?: string } = {},
): Promise<void> {
  return test.step(
    `chooseOption ${label} in ${control}`,
    async () => {
      const scripts = await ready(control);
      const page = control.page();
      if (await control.and(page.locator("select")).count())
        return chooseNative(control, label, keyboard);
      await requireElement(
        control,
        ":is(lu-combobox, lu-command) input[role=combobox]",
        "chooseOption: expected a select or a Combobox, Autocomplete or Command input",
      );
      if (!scripts) throw new Error("chooseOption on this input needs JavaScript");
      const id = await control.getAttribute("aria-controls");
      if (!id) throw new Error("chooseOption: the input has no aria-controls");
      const text = query ?? (typeof label === "string" ? label : undefined);
      if (text === undefined) throw new Error("chooseOption: a RegExp label needs a query");
      const list = byId(page, id);
      const command = (await control.locator("xpath=ancestor::lu-command").count()) > 0;
      if (keyboard) await control.focus();
      else await control.click();
      if (await control.inputValue()) {
        await control.press("ControlOrMeta+a");
        if (!text) await control.press("Backspace");
      }
      if (text) await control.pressSequentially(text);
      else if (!command && !(await list.isVisible())) await control.press("ArrowDown");
      const option = list.getByRole("option", { name: label, exact: true });
      await expect(option).toBeVisible();
      await expect(option).toBeEnabled();
      const {
        id: optionId,
        value,
        selectable: checkSelection,
      } = await option.evaluate((el) => {
        const selectable = el.hasAttribute("aria-selected");
        const textValue = el.getAttribute(selectable ? "data-label" : "data-value");
        return { id: el.id, selectable, value: textValue ?? el.textContent?.trim() ?? "" };
      });
      if (!optionId) throw new Error("chooseOption: expected an option with an id");
      if (keyboard) await pressOption(control, list, optionId);
      else await option.click();
      if (command) return;
      // Autocomplete commits text, without a selected state. A closed list is hidden from role queries.
      if (checkSelection) {
        await expect(byId(page, optionId)).toHaveAttribute("aria-selected", "true");
      }
      if ((await list.getAttribute("aria-multiselectable")) !== "true") {
        await expect(list).toBeHidden();
        await expect(control).toHaveValue(value);
      }
    },
    { box: true },
  );
}
