// @vitest-environment happy-dom
// Autocomplete controlled value regression (Base UI 1.10 parity).
import { flush, signal } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, beforeAll, expect, it } from "vitest";
import { installPopovers } from "../test/popover.ts";
import { Autocomplete } from "./autocomplete.tsx";
import type { ComboboxElement } from "../combobox/combobox.script.ts";

let dispose: (() => void) | undefined;

beforeAll(async () => {
  installPopovers();
  if (typeof HTMLElement.prototype.attachInternals !== "function") {
    HTMLElement.prototype.attachInternals = function () {
      return {
        setFormValue: () => {},
        setValidity: () => {},
      } as unknown as ElementInternals;
    };
  }
  await import("../combobox/combobox.script.ts");
});

afterEach(() => {
  dispose?.();
  document.body.innerHTML = "";
});

it("syncs typed text, filter, Clear button, and Escape when Autocomplete value signal changes", async () => {
  const query = signal("");
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Autocomplete.Root value={query()} onValueChange={(v) => query.set(v)} mode="both">
        <Autocomplete.Input />
        <Autocomplete.Clear />
        <Autocomplete.List>
          <Autocomplete.Item value="Apple">Apple</Autocomplete.Item>
          <Autocomplete.Item value="Banana">Banana</Autocomplete.Item>
        </Autocomplete.List>
      </Autocomplete.Root>
    ),
    container,
  );
  flush();
  await Promise.resolve();

  const host = container.querySelector("lu-combobox") as ComboboxElement;
  const input = container.querySelector<HTMLInputElement>("input[role=combobox]")!;
  const clear = container.querySelector<HTMLButtonElement>("button[command='--clear']")!;
  const options = [...container.querySelectorAll<HTMLElement>("[role=option]")];
  expect(clear.hidden).toBe(true);

  query.set("Ban");
  flush();
  expect(host.value).toBe("Ban");
  expect(input.value).toBe("Ban");
  expect(clear.hidden).toBe(false);
  expect(options[0]!.hidden).toBe(true);
  expect(options[1]!.hidden).toBe(false);

  // Open via ArrowDown (inline fills "Banana"), then Escape restores controlled "Ban".
  input.focus();
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
  );
  expect(host.open).toBe(true);
  input.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
  );
  expect(host.open).toBe(false);
  expect(input.value).toBe("Ban");
});
