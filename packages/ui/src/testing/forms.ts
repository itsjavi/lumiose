import { test, type Locator } from "@playwright/test";
import { byId, ready, requireElement } from "./upgrade.ts";

/** Values in submission order per name, including hidden inputs and files by name. */
export function formData(form: Locator): Promise<Record<string, string[]>> {
  return test.step(
    `formData ${form}`,
    async () => {
      const scripts = await ready(form);
      await requireElement(form, "form", "formData: expected a form");
      if (!scripts) throw new Error("formData needs JavaScript");
      return form.evaluate((element) => {
        const values = new Map<string, string[]>();
        for (const [name, value] of new FormData(element as HTMLFormElement)) {
          const entries = values.get(name) ?? [];
          entries.push(typeof value === "string" ? value : value.name);
          values.set(name, entries);
        }
        return Object.fromEntries(values);
      });
    },
    { box: true },
  );
}

/** Reads the visible Field.Error outputs. Poll this while validation is pending. */
export function fieldError(control: Locator): Promise<string | null> {
  return test.step(
    `fieldError ${control}`,
    async () => {
      await ready(control);
      await requireElement(
        control,
        "input, textarea, select, button, [aria-invalid], lu-field [role]",
        "fieldError: expected a field control",
      );
      if ((await control.getAttribute("aria-invalid")) !== "true") return null;
      const ids = await control.getAttribute("aria-describedby");
      const messages = [];
      for (const id of ids?.split(/\s+/) ?? []) {
        const output = byId(control.page(), id).and(control.page().locator("output:not([hidden])"));
        if (await output.isVisible()) messages.push((await output.innerText()).trim());
      }
      return messages.join(" ") || null;
    },
    { box: true },
  );
}
