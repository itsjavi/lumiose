// @vitest-environment happy-dom
// Virtualized pickers (TASK-639, decision-91): explicit composition of VirtualList / VirtualGrid
// inside Combobox.List, Autocomplete.List, and Command.List across 10,000-item datasets.
import { flush, signal } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Autocomplete } from "../autocomplete/autocomplete.tsx";
import { Combobox } from "../combobox/combobox.tsx";
import type { ComboboxElement } from "../combobox/combobox.script.ts";
import { Command } from "../command/command.tsx";
import type { CommandElement } from "../command/command.script.ts";
import { getVirtualController } from "./option-list-context.ts";
import { VirtualGrid, VirtualList } from "./virtual.tsx";

const ITEMS_10K = Array.from({ length: 10_000 }, (_, i) => ({
  id: `item-${i}`,
  label: `Option ${i}`,
}));

beforeAll(async () => {
  if (!("attachInternals" in HTMLElement.prototype)) {
    Object.defineProperty(HTMLElement.prototype, "attachInternals", {
      value() {
        return {
          form: null,
          validity: {},
          validationMessage: "",
          willValidate: true,
          setFormValue() {},
          setValidity() {},
          checkValidity: () => true,
          reportValidity: () => true,
        };
      },
    });
  }
  await import("../combobox/combobox.script.ts");
  await import("../command/command.script.ts");
  if (!("ResizeObserver" in globalThis)) {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    } as unknown as typeof ResizeObserver;
  }
  if (!("scrollBy" in Element.prototype)) {
    (Element.prototype as Element & { scrollBy: () => void }).scrollBy = () => {};
  }
  if (!("showPopover" in HTMLElement.prototype)) {
    const open = new WeakSet<Element>();
    const matches = Element.prototype.matches;
    Element.prototype.matches = function (this: Element, selector: string) {
      if (selector === ":popover-open") return open.has(this);
      return matches.call(this, selector);
    } as typeof Element.prototype.matches;
    Object.defineProperties(HTMLElement.prototype, {
      showPopover: {
        value(this: HTMLElement) {
          if (open.has(this)) return;
          open.add(this);
          this.dispatchEvent(
            Object.assign(new Event("toggle"), { oldState: "closed", newState: "open" }),
          );
        },
      },
      hidePopover: {
        value(this: HTMLElement) {
          if (!open.has(this)) return;
          open.delete(this);
          this.dispatchEvent(
            Object.assign(new Event("toggle"), { oldState: "open", newState: "closed" }),
          );
        },
      },
    });
  }
});

let dispose: (() => void) | undefined;
afterEach(() => {
  dispose?.();
  dispose = undefined;
  document.body.innerHTML = "";
});

const tick = () => new Promise<void>((resolve) => queueMicrotask(resolve));
const key = (target: Element, name: string, init: KeyboardEventInit = {}) => {
  const event = new KeyboardEvent("keydown", {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
};

function setup<T extends Element>(view: () => JSX.Element, selector: string): T {
  const container = document.createElement("div");
  document.body.append(container);
  dispose = render(view, container);
  return container.querySelector<T>(selector)!;
}

describe("virtualized pickers (TASK-639)", () => {
  it("Combobox + VirtualList: 10k items, itemToStringLabel, aria-setsize/posinset, PageDown/End/Home, active pinning", async () => {
    const itemToStringLabel = vi.fn((val: string) => {
      const idx = Number(val.replace("item-", ""));
      return Number.isFinite(idx) && ITEMS_10K[idx] ? ITEMS_10K[idx]!.label : undefined;
    });
    const el = setup<ComboboxElement>(
      () => (
        <Combobox.Root value="item-9500" filter="none" itemToStringLabel={itemToStringLabel}>
          <Combobox.Label>Pick one</Combobox.Label>
          <Combobox.Input />
          <Combobox.List>
            <VirtualList items={ITEMS_10K} itemKey={(item) => item.id} size={32} initial={12}>
              {(row) => <Combobox.Item value={row.item.id}>{row.item.label}</Combobox.Item>}
            </VirtualList>
          </Combobox.List>
        </Combobox.Root>
      ),
      "lu-combobox",
    );
    await tick();
    flush();

    // Selected label resolved even though item-9500 is NOT in the mounted window.
    expect(itemToStringLabel).toHaveBeenCalledWith("item-9500");
    expect(el.input!.value).toBe("Option 9500");

    const list = el.listbox!;
    expect(list.hasAttribute("data-virtual")).toBe(true);
    expect(list.getAttribute("role")).toBe("listbox");
    expect(el.input!.getAttribute("aria-haspopup")).toBe("listbox");
    const ctrl = getVirtualController(list)!;
    expect(ctrl.count()).toBe(10_000);
    expect(ctrl.columns()).toBe(1);

    // Only the initial window is mounted, with full-dataset ARIA attributes.
    const mountedOptions = list.querySelectorAll('[role="option"]');
    expect(mountedOptions.length).toBeLessThan(30);
    expect(mountedOptions[0]!.getAttribute("aria-setsize")).toBe("10000");
    expect(mountedOptions[0]!.getAttribute("aria-posinset")).toBe("1");

    // Open and navigate with ArrowDown, PageDown, End, Home across unmounted items.
    el.input!.focus();
    key(el.input!, "ArrowDown");
    flush();
    expect(ctrl.activeIndex()).toBe(0);

    key(el.input!, "PageDown");
    flush();
    expect(ctrl.activeIndex()).toBeGreaterThan(0);

    key(el.input!, "End");
    flush();
    await tick();
    expect(ctrl.activeIndex()).toBe(9999);

    // Active row (9999) is pinned in DOM so aria-activedescendant resolves.
    const lastEl = list.querySelector('[data-index="9999"]');
    expect(lastEl).not.toBeNull();
    expect(el.input!.getAttribute("aria-activedescendant")).toBe(lastEl!.id);

    key(el.input!, "Home");
    flush();
    expect(ctrl.activeIndex()).toBe(0);
  });

  it.each([Combobox, Autocomplete])(
    "matches both controls to a grid inside Popup (%#)",
    async (Picker) => {
      const el = setup<ComboboxElement>(
        () => (
          <Picker.Root>
            <Picker.Input />
            <Picker.Trigger>Toggle</Picker.Trigger>
            <Picker.Popup>
              <Picker.List>
                <VirtualGrid
                  items={["A", "B"]}
                  itemKey={(item) => item}
                  columns={2}
                  size={32}
                  initial={2}
                >
                  {(cell) => <Picker.Item value={cell.item}>{cell.item}</Picker.Item>}
                </VirtualGrid>
              </Picker.List>
            </Picker.Popup>
          </Picker.Root>
        ),
        "lu-combobox",
      );
      await tick();
      flush();
      const grid = el.listbox!;
      expect(grid.getAttribute("role")).toBe("grid");
      for (const control of [el.input!, el.querySelector("button")!]) {
        expect(control.getAttribute("aria-haspopup")).toBe("grid");
        expect(control.getAttribute("aria-controls")).toBe(grid.id);
      }
      expect(grid.querySelector('div[role="row"] [role="gridcell"]')).not.toBeNull();
    },
  );

  it("Command + VirtualGrid: grid ARIA roles/counts and 2D Arrow navigation", async () => {
    const onSelect = vi.fn();
    const el = setup<CommandElement>(
      () => (
        <Command.Root filter="none" onSelect={onSelect}>
          <Command.Input aria-label="Search grid" />
          <Command.List>
            <VirtualGrid
              items={ITEMS_10K.slice(0, 100)}
              itemKey={(item) => item.id}
              columns={4}
              size={40}
              initial={12}
            >
              {(cell) => <Command.Item value={cell.item.id}>{cell.item.label}</Command.Item>}
            </VirtualGrid>
          </Command.List>
        </Command.Root>
      ),
      "lu-command",
    );
    await tick();
    flush();

    const list = el.list!;
    expect(list.getAttribute("role")).toBe("grid");
    expect(el.input!.getAttribute("aria-haspopup")).toBe("grid");
    expect(el.input!.getAttribute("aria-controls")).toBe(list.id);
    expect(list.getAttribute("aria-rowcount")).toBe("25");
    expect(list.getAttribute("aria-colcount")).toBe("4");
    expect(list.querySelectorAll('div[role="row"]').length).toBeGreaterThan(0);
    expect(list.querySelector('li[role="row"]')).toBeNull();
    const firstCell = list.querySelector('[role="gridcell"]')!;
    expect(firstCell.getAttribute("aria-colindex")).toBe("1");

    const ctrl = getVirtualController(list)!;
    el.input!.focus();
    flush();
    expect(ctrl.activeIndex()).toBe(0);

    // Move right (col 0 -> col 1) and down (row 0 col 1 -> row 1 col 1 = index 5).
    key(el.input!, "ArrowRight");
    flush();
    expect(ctrl.activeIndex()).toBe(1);
    key(el.input!, "ArrowDown");
    flush();
    expect(ctrl.activeIndex()).toBe(5);
    key(el.input!, "ArrowLeft");
    flush();
    expect(ctrl.activeIndex()).toBe(4);
    key(el.input!, "Enter");
    expect(onSelect).toHaveBeenCalledWith("item-4");
  });

  it("Autocomplete + VirtualList: external filter='none' updates dataset without full DOM rescan", async () => {
    const query = signal("");
    const filtered = () => {
      const q = query().trim().toLowerCase();
      return q ? ITEMS_10K.filter((item) => item.label.toLowerCase().includes(q)) : ITEMS_10K;
    };
    const el = setup<ComboboxElement>(
      () => (
        <Autocomplete.Root mode="none" bind:value={query}>
          <Autocomplete.Label>Search 10k</Autocomplete.Label>
          <Autocomplete.Input />
          <Autocomplete.List>
            <VirtualList items={filtered()} itemKey={(item) => item.id} size={32} initial={10}>
              {(row) => <Autocomplete.Item value={row.item.id}>{row.item.label}</Autocomplete.Item>}
            </VirtualList>
          </Autocomplete.List>
        </Autocomplete.Root>
      ),
      "lu-combobox",
    );
    await tick();
    flush();

    const ctrl = getVirtualController(el.listbox)!;
    expect(ctrl.count()).toBe(10_000);

    // Simulate rapid filtering down to matching subset.
    query.set("999");
    el.input!.value = "999";
    el.input!.dispatchEvent(new Event("input", { bubbles: true }));
    flush();
    await tick();
    expect(ctrl.count()).toBe(filtered().length);
    expect(ctrl.count()).toBeLessThan(100);
    const first = el.listbox!.querySelector('[role="option"]')!;
    expect(first.getAttribute("aria-setsize")).toBe(String(filtered().length));
  });
});
