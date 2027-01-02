// @vitest-environment happy-dom
// Menu in the browser build (TASK-357): the `lu-menu` element's keyboard, focus and item behaviour,
// and the components' sync with signals. happy-dom has no popover API, top layer or layout, so a
// stub below stands in for `showPopover`, `hidePopover`, `:popover-open`, `:dir()` and the boxes
// of rendered items, firing toggle events synchronously; examples/ui-e2e checks the real thing in
// Chromium.
import { flush, signal } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Menu } from "./menu.tsx";
import type { MenuElement } from "./menu.script.ts";

// The popover stub ----------------------------------------------------------------------------

const shown = new Set<HTMLElement>();

function fire(element: HTMLElement, type: string, newState: "open" | "closed") {
  const oldState = newState === "open" ? "closed" : "open";
  element.dispatchEvent(Object.assign(new Event(type), { newState, oldState }));
}

/** Whether `popover`, or a popover around it, is closed. */
function closed(popover: HTMLElement | null): boolean {
  return (
    popover !== null &&
    (!shown.has(popover) || closed(popover.parentElement?.closest("[popover]") ?? null))
  );
}

const auto = (element: HTMLElement) => element.getAttribute("popover") === "auto";

function hide(element: HTMLElement) {
  if (!shown.has(element)) return;
  // Auto popovers nested in it close first, as in the auto popover stack.
  for (const other of shown) {
    if (other !== element && element.contains(other) && auto(other)) hide(other);
  }
  fire(element, "beforetoggle", "closed");
  shown.delete(element);
  fire(element, "toggle", "closed");
}

beforeAll(() => {
  const proto = HTMLElement.prototype as HTMLElement & Record<string, unknown>;
  proto.showPopover = function (this: HTMLElement) {
    if (shown.has(this)) return;
    // Opening an auto popover closes the open auto popovers that are not its ancestors.
    if (auto(this))
      for (const other of shown) if (auto(other) && !other.contains(this)) hide(other);
    fire(this, "beforetoggle", "open");
    shown.add(this);
    fire(this, "toggle", "open");
  };
  proto.hidePopover = function (this: HTMLElement) {
    hide(this);
  };
  const matches = Element.prototype.matches;
  Element.prototype.matches = function (this: Element, selector: string) {
    if (selector === ":popover-open") return shown.has(this as HTMLElement);
    if (selector === ":dir(rtl)") return this.closest("[dir]")?.getAttribute("dir") === "rtl";
    return matches.call(this, selector);
  } as typeof matches;
  // Rendered: not hidden, and every popover around it is open.
  Element.prototype.getClientRects = function (this: Element) {
    const rendered = !this.closest("[hidden]") && !closed(this.closest("[popover]"));
    return (rendered ? [new DOMRect(0, 0, 10, 10)] : []) as unknown as DOMRectList;
  };
});

// Helpers -------------------------------------------------------------------------------------

let dispose: (() => void) | undefined;

function mount(ui: () => JSX.Element): HTMLElement {
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(ui, container);
  flush();
  return container;
}

afterEach(() => {
  for (const element of shown) hide(element);
  dispose?.();
  document.body.innerHTML = "";
});

const active = () => document.activeElement;
const item = (name: string) =>
  [...document.querySelectorAll<HTMLElement>("[role^=menuitem]")].find(
    (element) => element.textContent?.trim() === name,
  )!;
const trigger = (name: string) =>
  [...document.querySelectorAll<HTMLElement>("[aria-haspopup=menu]")].find(
    (element) => element.textContent?.trim() === name,
  )!;
const menuOf = (element: Element) => element.closest<MenuElement>("lu-menu")!;
const checked = () =>
  [...document.querySelectorAll("[aria-checked=true]")].map((element) => element.textContent);

function key(target: Element, name: string, init: KeyboardEventInit = {}): KeyboardEvent {
  const event = new KeyboardEvent("keydown", {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

/** Presses keys on whatever has focus. */
function keys(...names: string[]) {
  for (const name of names) key(active()!, name);
}

/** A press and release of a pointer on `target`. */
function press(target: Element, init: PointerEventInit = {}) {
  for (const type of ["pointerdown", "pointerup"]) {
    target.dispatchEvent(
      new PointerEvent(type, { bubbles: true, button: 0, isPrimary: true, ...init }),
    );
  }
}
function click(target: HTMLElement, init: MouseEventInit = {}) {
  target.dispatchEvent(
    new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1, ...init }),
  );
}

function Edit(props: { onRename?: () => void; onPinned?: (checked: boolean) => void }) {
  return (
    <>
      <Menu.Root>
        <Menu.Trigger>Edit</Menu.Trigger>
        <Menu.Popup>
          <Menu.Item onClick={props.onRename}>Rename</Menu.Item>
          <Menu.Item disabled>Delete</Menu.Item>
          <Menu.Item hidden>Hidden</Menu.Item>
          <Menu.LinkItem href="#help">Help</Menu.LinkItem>
          <Menu.CheckboxItem onCheckedChange={props.onPinned}>Pinned</Menu.CheckboxItem>
          <Menu.SubmenuRoot>
            <Menu.SubmenuTrigger>Share</Menu.SubmenuTrigger>
            <Menu.Popup>
              <Menu.Item>Email</Menu.Item>
              <Menu.Item>Link</Menu.Item>
            </Menu.Popup>
          </Menu.SubmenuRoot>
          <Menu.Item label="zoom">Zoom in</Menu.Item>
        </Menu.Popup>
      </Menu.Root>
      <button type="button">After</button>
    </>
  );
}

/** Opens the Edit menu from the keyboard, focused on its first item. */
function openEdit() {
  mount(() => <Edit />);
  key(trigger("Edit"), "ArrowDown");
  expect(active()).toBe(item("Rename"));
}

// The element ---------------------------------------------------------------------------------

describe("lu-menu: opening and focus", () => {
  it("opens on Arrow Down at the first item and on Arrow Up at the last", () => {
    mount(() => <Edit />);
    const edit = trigger("Edit");
    expect(edit.hasAttribute("aria-expanded")).toBe(false);
    expect(key(edit, "ArrowDown").defaultPrevented).toBe(true);
    expect(menuOf(edit).open).toBe(true);
    expect(edit.getAttribute("aria-expanded")).toBe("true");
    expect(active()).toBe(item("Rename"));

    keys("Escape");
    expect(menuOf(edit).open).toBe(false);
    expect(edit.getAttribute("aria-expanded")).toBe("false");
    expect(active()).toBe(edit);

    key(edit, "ArrowUp");
    expect(active()).toBe(item("Zoom in"));
  });

  it("toggles on the trigger's click: Enter or Space (no detail) focus the first item, a tap the popup", () => {
    mount(() => <Edit />);
    const edit = trigger("Edit");
    const menu = menuOf(edit);
    // The element toggles the menu on the trigger's click, instead of `popovertarget`.
    const enter = new MouseEvent("click", { bubbles: true, cancelable: true, detail: 0 });
    edit.dispatchEvent(enter);
    expect(enter.defaultPrevented).toBe(true);
    expect(menu.open).toBe(true);
    expect(active()).toBe(item("Rename"));
    click(edit, { detail: 0 });
    expect(menu.open).toBe(false);

    click(edit, { detail: 1 });
    expect(menu.open).toBe(true);
    expect(active()).toBe(menu.popup);
  });

  it("follows focus with data-highlighted", () => {
    openEdit();
    expect(item("Rename").hasAttribute("data-highlighted")).toBe(true);
    keys("ArrowDown");
    expect(item("Rename").hasAttribute("data-highlighted")).toBe(false);
    expect(item("Delete").hasAttribute("data-highlighted")).toBe(true);
  });
});

describe("lu-menu: light dismiss", () => {
  it("makes the popup a manual popover and closes it on a main-button press outside", () => {
    openEdit();
    const menu = menuOf(item("Rename"));
    expect(menu.popup!.getAttribute("popover")).toBe("manual");
    const after = document.querySelector<HTMLElement>("button:not([role], [aria-haspopup])")!;
    press(item("Delete"));
    expect(menu.open).toBe(true);
    press(after, { button: 2 });
    press(after, { button: 1 });
    press(after, { isPrimary: false });
    expect(menu.open).toBe(true);
    press(after);
    expect(menu.open).toBe(false);
  });

  it("closes a submenu on a press in its parent, and the whole tree on a press outside", () => {
    openEdit();
    const share = trigger("Share");
    share.focus();
    key(share, "ArrowRight");
    const sub = menuOf(item("Email"));
    const root = menuOf(item("Rename"));
    press(root.popup!);
    expect(sub.open).toBe(false);
    expect(root.open).toBe(true);
    key(share, "ArrowRight");
    press(document.body);
    expect(sub.open).toBe(false);
    expect(root.open).toBe(false);
  });
});

describe("lu-menu: keyboard navigation", () => {
  it("moves with the arrows, looping, past hidden items and onto disabled ones", () => {
    openEdit();
    keys("ArrowDown");
    expect(active()).toBe(item("Delete"));
    keys("ArrowDown");
    expect(active()).toBe(item("Help"));
    keys("ArrowDown", "ArrowDown", "ArrowDown");
    expect(active()).toBe(item("Zoom in"));
    keys("ArrowDown");
    expect(active()).toBe(item("Rename"));
    keys("ArrowUp");
    expect(active()).toBe(item("Zoom in"));
  });

  it("stops at the first and last items when loopFocus is false", () => {
    mount(() => (
      <Menu.Root loopFocus={false}>
        <Menu.Trigger>Edit</Menu.Trigger>
        <Menu.Popup>
          <Menu.Item>First</Menu.Item>
          <Menu.Item>Second</Menu.Item>
          <Menu.Item>Third</Menu.Item>
        </Menu.Popup>
      </Menu.Root>
    ));
    key(trigger("Edit"), "ArrowDown");
    expect(active()).toBe(item("First"));
    const up = key(active()!, "ArrowUp");
    expect(up.defaultPrevented).toBe(true);
    expect(active()).toBe(item("First"));
    keys("End");
    expect(active()).toBe(item("Third"));
    const down = key(active()!, "ArrowDown");
    expect(down.defaultPrevented).toBe(true);
    expect(active()).toBe(item("Third"));
    // Opening from pointer (focus on popup) still enters at first/last item.
    keys("Escape");
    click(trigger("Edit"), { detail: 1 });
    expect(active()).toBe(menuOf(item("First")).popup);
    keys("ArrowDown");
    expect(active()).toBe(item("First"));
  });

  it("goes to the ends with Home and End", () => {
    openEdit();
    keys("End");
    expect(active()).toBe(item("Zoom in"));
    keys("Home");
    expect(active()).toBe(item("Rename"));
  });

  it("matches typed text, cycles a repeated letter and matches label", () => {
    mount(() => (
      <Menu.Root>
        <Menu.Trigger>File</Menu.Trigger>
        <Menu.Popup>
          <Menu.Item>Copy</Menu.Item>
          <Menu.Item>Cut</Menu.Item>
          <Menu.Item>Paste</Menu.Item>
          <Menu.Item label="Clear">⌫ Delete</Menu.Item>
          <Menu.Item disabled>Close</Menu.Item>
        </Menu.Popup>
      </Menu.Root>
    ));
    key(trigger("File"), "ArrowDown");
    // A repeated letter cycles through the items that start with it, disabled ones included.
    keys("c");
    expect(active()).toBe(item("Cut"));
    keys("c");
    expect(active()).toBe(item("⌫ Delete"));
    keys("c");
    expect(active()).toBe(item("Close"));
    keys("c");
    expect(active()).toBe(item("Copy"));
    // More letters refine the match from the current item.
    keys("l");
    expect(active()).toBe(item("⌫ Delete"));
    keys("x");
    // "clx" matches nothing: focus stays.
    expect(active()).toBe(item("⌫ Delete"));
  });

  it("starts a new search after a pause, and types Space only during a search", () => {
    openEdit();
    const now = vi.spyOn(performance, "now");
    let t = 10_000;
    const at = (name: string) => {
      t += 10;
      now.mockReturnValue(t);
      return key(active()!, name, {});
    };
    // happy-dom stamps events with performance.now().
    at("h");
    expect(active()).toBe(item("Help"));
    t += 1000;
    at("z");
    expect(active()).toBe(item("Zoom in"));
    t += 1000;
    expect(at(" ").defaultPrevented).toBe(false);
    at("s");
    expect(active()).toBe(item("Share"));
    // Space right after a letter is part of the text, not a click.
    expect(at(" ").defaultPrevented).toBe(true);
    now.mockRestore();
  });

  it("closes on Tab and moves on from the trigger; Shift+Tab stays on the trigger", () => {
    openEdit();
    const menu = menuOf(item("Rename"));
    expect(menu.popup!.inert).toBe(false);
    const tab = key(active()!, "Tab");
    expect(tab.defaultPrevented).toBe(false);
    expect(menu.open).toBe(false);
    expect(menu.popup!.inert).toBe(true);
    expect(menu.popup!.hasAttribute("inert")).toBe(true);
    expect(active()).toBe(trigger("Edit"));

    key(trigger("Edit"), "ArrowDown");
    expect(menu.popup!.inert).toBe(false);
    expect(menu.popup!.hasAttribute("inert")).toBe(false);
    const back = key(active()!, "Tab", { shiftKey: true });
    expect(back.defaultPrevented).toBe(true);
    expect(menu.popup!.inert).toBe(true);
    expect(active()).toBe(trigger("Edit"));
  });

  it("marks closing popups and submenus inert immediately during exit transitions", () => {
    openEdit();
    const root = menuOf(item("Rename"));
    const share = trigger("Share");
    share.focus();
    key(share, "ArrowRight");
    const sub = menuOf(item("Email"));
    expect(root.popup!.inert).toBe(false);
    expect(sub.popup!.inert).toBe(false);

    keys("Escape");
    expect(sub.popup!.inert).toBe(true);
    expect(root.popup!.inert).toBe(false);

    key(share, "ArrowRight");
    expect(sub.popup!.inert).toBe(false);
    root.open = false;
    expect(sub.popup!.inert).toBe(true);
    expect(root.popup!.inert).toBe(true);

    // Direct popover toggle also stays in sync, and detaching clears inert.
    root.popup!.showPopover();
    expect(root.popup!.inert).toBe(false);
    root.popup!.hidePopover();
    expect(root.popup!.inert).toBe(true);
    root.remove();
    expect(root.popup!.inert).toBe(false);
  });

  it("handles mouse release inside a shadow root without dismissing prematurely (Base UI #6064)", () => {
    const host = document.body.appendChild(document.createElement("div"));
    const shadow = host.attachShadow({ mode: "open" });
    const container = shadow.appendChild(document.createElement("div"));
    const onRename = vi.fn();
    const stop = render(() => <Edit onRename={onRename} />, container);
    flush();
    try {
      const edit = shadow.querySelector<HTMLElement>("[aria-haspopup=menu]")!;
      const menu = edit.closest<MenuElement>("lu-menu")!;
      const rename = [...shadow.querySelectorAll<HTMLElement>("[role^=menuitem]")].find(
        (el) => el.textContent?.trim() === "Rename",
      )!;
      const after = shadow.querySelector<HTMLElement>("button:not([role], [aria-haspopup])")!;

      // Press and release on trigger inside shadow root keeps the menu open.
      edit.dispatchEvent(
        new PointerEvent("pointerdown", {
          bubbles: true,
          composed: true,
          button: 0,
          isPrimary: true,
          pointerType: "mouse",
        }),
      );
      expect(menu.open).toBe(true);
      edit.dispatchEvent(
        new PointerEvent("pointerup", {
          bubbles: true,
          composed: true,
          button: 0,
          isPrimary: true,
          pointerType: "mouse",
        }),
      );
      expect(menu.open).toBe(true);

      // Drag from trigger and release on an item inside a nested shadow root runs the item.
      menu.open = false;
      const innerHost = rename.appendChild(document.createElement("span"));
      const innerShadow = innerHost.attachShadow({ mode: "open" });
      const innerLeaf = innerShadow.appendChild(document.createElement("span"));
      const now = vi.spyOn(performance, "now");
      now.mockReturnValue(1000);
      edit.dispatchEvent(
        new PointerEvent("pointerdown", {
          bubbles: true,
          composed: true,
          button: 0,
          isPrimary: true,
          pointerType: "mouse",
        }),
      );
      expect(menu.open).toBe(true);
      now.mockReturnValue(1300);
      innerLeaf.dispatchEvent(
        new PointerEvent("pointerup", {
          bubbles: true,
          composed: true,
          button: 0,
          isPrimary: true,
          pointerType: "mouse",
        }),
      );
      now.mockRestore();
      expect(onRename).toHaveBeenCalledTimes(1);
      expect(menu.open).toBe(false);

      // Press outside inside the same shadow root dismisses the menu.
      key(edit, "ArrowDown");
      expect(menu.open).toBe(true);
      after.dispatchEvent(
        new PointerEvent("pointerdown", {
          bubbles: true,
          composed: true,
          button: 0,
          isPrimary: true,
        }),
      );
      after.dispatchEvent(
        new PointerEvent("pointerup", {
          bubbles: true,
          composed: true,
          button: 0,
          isPrimary: true,
        }),
      );
      expect(menu.open).toBe(false);
    } finally {
      stop();
    }
  });

  it("leaves the keys and items of a popover nested in the popup to it (Base UI #6070)", () => {
    mount(() => (
      <Menu.Root>
        <Menu.Trigger>File</Menu.Trigger>
        <Menu.Popup>
          <Menu.Item>Apple</Menu.Item>
          <Menu.Item>Banana</Menu.Item>
          <div popover="manual" id="rename">
            <input aria-label="Name" />
            <button type="button" role="menuitem">
              Inner
            </button>
          </div>
        </Menu.Popup>
      </Menu.Root>
    ));
    key(trigger("File"), "ArrowDown");
    expect(active()).toBe(item("Apple"));
    const nested = document.getElementById("rename")!;
    nested.showPopover();
    const field = nested.querySelector("input")!;
    field.focus();
    expect(key(field, "a").defaultPrevented).toBe(false);
    expect(key(field, "ArrowDown").defaultPrevented).toBe(false);
    expect(active()).toBe(field);
    expect(key(field, "Tab").defaultPrevented).toBe(false);
    expect(menuOf(item("Apple")).open).toBe(true);
    // The menu's own keys skip the popover's item.
    item("Banana").focus();
    keys("ArrowDown");
    expect(active()).toBe(item("Apple"));
  });

  it("ignores keys while composing text", () => {
    openEdit();
    key(active()!, "ArrowDown", { isComposing: true });
    expect(active()).toBe(item("Rename"));
  });
});

describe("lu-menu: items", () => {
  it("closes the menu and focuses the trigger before an item's handlers run", () => {
    let seen: { open: boolean; focus: Element | null } | undefined;
    mount(() => (
      <Edit onRename={() => (seen = { open: menuOf(item("Rename")).open, focus: active() })} />
    ));
    key(trigger("Edit"), "ArrowDown");
    click(item("Rename"));
    expect(seen).toEqual({ open: false, focus: trigger("Edit") });
  });

  it("does not run a disabled item, and keeps the menu open", () => {
    const onClick = vi.fn();
    mount(() => (
      <Menu.Root>
        <Menu.Trigger>Edit</Menu.Trigger>
        <Menu.Popup>
          <Menu.Item disabled onClick={onClick} on:click={onClick}>
            Delete
          </Menu.Item>
        </Menu.Popup>
      </Menu.Root>
    ));
    key(trigger("Edit"), "ArrowDown");
    click(item("Delete"));
    expect(onClick).not.toHaveBeenCalled();
    expect(menuOf(item("Delete")).open).toBe(true);
  });

  it("toggles a checkbox item, fires checkedchange and stays open", () => {
    const changes: boolean[] = [];
    mount(() => <Edit onPinned={(next) => changes.push(next)} />);
    key(trigger("Edit"), "ArrowDown");
    const pinned = item("Pinned");
    expect(pinned.getAttribute("aria-checked")).toBe("false");
    click(pinned);
    click(pinned);
    expect(changes).toEqual([true, false]);
    expect(pinned.getAttribute("aria-checked")).toBe("false");
    expect(menuOf(pinned).open).toBe(true);
  });

  it("checks one radio item per group, and closes when closeOnClick says so", () => {
    mount(() => (
      <Menu.Root>
        <Menu.Trigger>View</Menu.Trigger>
        <Menu.Popup>
          <Menu.RadioGroup defaultValue="a">
            <Menu.RadioItem value="a">A</Menu.RadioItem>
            <Menu.RadioItem value="b">B</Menu.RadioItem>
          </Menu.RadioGroup>
          <Menu.RadioGroup defaultValue="x">
            <Menu.RadioItem value="x">X</Menu.RadioItem>
            <Menu.RadioItem value="y" closeOnClick>
              Y
            </Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Popup>
      </Menu.Root>
    ));
    key(trigger("View"), "ArrowDown");
    click(item("B"));
    expect(checked()).toEqual(["B", "X"]);
    expect(menuOf(item("B")).open).toBe(true);
    click(item("Y"));
    expect(checked()).toEqual(["B", "Y"]);
    expect(menuOf(item("B")).open).toBe(false);
  });

  it("leaves the menu open for a link opened elsewhere", () => {
    openEdit();
    const help = item("Help");
    help.addEventListener("click", (event) => event.preventDefault());
    click(help, { ctrlKey: true });
    expect(menuOf(help).open).toBe(true);
    click(help);
    expect(menuOf(help).open).toBe(false);
  });
});

describe("lu-menu: submenus", () => {
  it("opens with Arrow Right on its first item, closes with Arrow Left back on its trigger", () => {
    openEdit();
    const share = trigger("Share");
    share.focus();
    key(share, "ArrowRight");
    expect(menuOf(item("Email")).open).toBe(true);
    expect(share.getAttribute("aria-expanded")).toBe("true");
    expect(active()).toBe(item("Email"));
    keys("ArrowDown");
    expect(active()).toBe(item("Link"));
    keys("ArrowLeft");
    expect(menuOf(item("Email")).open).toBe(false);
    expect(menuOf(share.parentElement!.parentElement!).open).toBe(true);
    expect(active()).toBe(share);
  });

  it("swaps the arrows right to left", () => {
    document.documentElement.dir = "rtl";
    try {
      openEdit();
      const share = trigger("Share");
      share.focus();
      key(share, "ArrowRight");
      expect(menuOf(item("Email")).open).toBe(false);
      key(share, "ArrowLeft");
      expect(active()).toBe(item("Email"));
      keys("ArrowRight");
      expect(active()).toBe(share);
    } finally {
      document.documentElement.removeAttribute("dir");
    }
  });

  it("closes one level per Escape, and the whole tree when an item runs", () => {
    openEdit();
    const share = trigger("Share");
    const root = menuOf(item("Rename"));
    share.focus();
    key(share, "ArrowRight");
    keys("Escape");
    expect(menuOf(item("Email")).open).toBe(false);
    expect(root.open).toBe(true);
    expect(active()).toBe(share);

    key(share, "ArrowRight");
    click(item("Link"));
    expect(menuOf(item("Email")).open).toBe(false);
    expect(root.open).toBe(false);
    expect(active()).toBe(trigger("Edit"));
  });

  it("an Escape on the trigger of a submenu opened by hover closes the submenu first", () => {
    openEdit();
    const share = trigger("Share");
    share.focus();
    menuOf(item("Email")).popup!.showPopover();
    keys("Escape");
    expect(menuOf(item("Email")).open).toBe(false);
    expect(menuOf(item("Rename")).open).toBe(true);
    expect(active()).toBe(share);
  });
});

// The components and signals ------------------------------------------------------------------

describe("Menu with signals", () => {
  it("opens and closes with the open prop, and reports every change through onOpenChange", () => {
    const open = signal(false);
    const changes: boolean[] = [];
    mount(() => (
      <Menu.Root
        open={open()}
        onOpenChange={(next) => {
          changes.push(next);
          open.set(next);
        }}
      >
        <Menu.Trigger>Edit</Menu.Trigger>
        <Menu.Popup>
          <Menu.SubmenuRoot>
            <Menu.SubmenuTrigger>Share</Menu.SubmenuTrigger>
            <Menu.Popup>
              <Menu.Item>Email</Menu.Item>
            </Menu.Popup>
          </Menu.SubmenuRoot>
          <Menu.Item>Rename</Menu.Item>
        </Menu.Popup>
      </Menu.Root>
    ));
    const menu = menuOf(item("Rename"));
    open.set(true);
    flush();
    expect(menu.open).toBe(true);
    expect(active()).toBe(trigger("Share"));

    // A submenu's openchange stays with the submenu.
    key(trigger("Share"), "ArrowRight");
    keys("Escape");
    expect(changes).toEqual([true]);

    keys("Escape");
    flush();
    expect(changes).toEqual([true, false]);
    expect(open()).toBe(false);
  });

  it("keeps a signal in sync with bind:open", () => {
    const open = signal(false);
    mount(() => (
      <Menu.Root bind:open={open}>
        <Menu.Trigger>Edit</Menu.Trigger>
        <Menu.Popup>
          <Menu.Item>Rename</Menu.Item>
        </Menu.Popup>
      </Menu.Root>
    ));
    const menu = menuOf(item("Rename"));
    open.set(true);
    flush();
    expect(menu.open).toBe(true);
    click(item("Rename"));
    flush();
    expect(open()).toBe(false);
    key(trigger("Edit"), "ArrowDown");
    flush();
    expect(open()).toBe(true);
  });

  it("opens on mount when open starts true", () => {
    mount(() => (
      <Menu.Root open>
        <Menu.Trigger>Edit</Menu.Trigger>
        <Menu.Popup>
          <Menu.Item>Rename</Menu.Item>
        </Menu.Popup>
      </Menu.Root>
    ));
    expect(menuOf(item("Rename")).open).toBe(true);
    expect(active()).toBe(item("Rename"));
  });

  it("keeps a signal in sync with bind:checked, both ways", () => {
    const pinned = signal(true);
    mount(() => (
      <Menu.Root open>
        <Menu.Trigger>Edit</Menu.Trigger>
        <Menu.Popup>
          <Menu.CheckboxItem bind:checked={pinned}>Pinned</Menu.CheckboxItem>
        </Menu.Popup>
      </Menu.Root>
    ));
    const pinnedItem = item("Pinned");
    expect(pinnedItem.getAttribute("aria-checked")).toBe("true");
    click(pinnedItem);
    flush();
    expect(pinned()).toBe(false);
    expect(pinnedItem.getAttribute("aria-checked")).toBe("false");
    pinned.set(true);
    flush();
    expect(pinnedItem.getAttribute("aria-checked")).toBe("true");
  });

  it("keeps a signal in sync with a radio group's bind:value, both ways", () => {
    const sort = signal("name");
    mount(() => (
      <Menu.Root open>
        <Menu.Trigger>Sort</Menu.Trigger>
        <Menu.Popup>
          <Menu.RadioGroup bind:value={sort}>
            <Menu.RadioItem value="name">Name</Menu.RadioItem>
            <Menu.RadioItem value="date">Date</Menu.RadioItem>
          </Menu.RadioGroup>
        </Menu.Popup>
      </Menu.Root>
    ));
    expect(checked()).toEqual(["Name"]);
    click(item("Date"));
    flush();
    expect(sort()).toBe("date");
    expect(checked()).toEqual(["Date"]);
    sort.set("name");
    flush();
    expect(checked()).toEqual(["Name"]);
  });

  it("references a GroupLabel only while it renders", () => {
    const labelled = signal(true);
    mount(() => (
      <Menu.Root>
        <Menu.Trigger>Sort</Menu.Trigger>
        <Menu.Popup>
          <Menu.Group>
            {labelled() ? <Menu.GroupLabel>Sort by</Menu.GroupLabel> : null}
            <Menu.Item>Name</Menu.Item>
          </Menu.Group>
        </Menu.Popup>
      </Menu.Root>
    ));
    const group = document.querySelector("[role=group]")!;
    const label = document.querySelector("[role=presentation]")!;
    expect(group.getAttribute("aria-labelledby")).toBe(label.id);
    labelled.set(false);
    flush();
    expect(group.hasAttribute("aria-labelledby")).toBe(false);
  });

  it("forwards the popup's ref", () => {
    let popup: HTMLDivElement | undefined;
    mount(() => (
      <Menu.Root>
        <Menu.Trigger>Edit</Menu.Trigger>
        <Menu.Popup ref={(element) => (popup = element)}>
          <Menu.Item>Rename</Menu.Item>
        </Menu.Popup>
      </Menu.Root>
    ));
    expect(popup).toBe(menuOf(item("Rename")).popup);
  });
});
