// @vitest-environment happy-dom
import { signal } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Command } from "./command.tsx";
import type { CommandElement, CommandFilterItem } from "./command.script.ts";

beforeAll(async () => {
  await import("./command.script.ts");
  // Minimal popover shim for happy-dom, matching other *.dom.test.tsx suites.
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

function setup(view: () => JSX.Element) {
  const container = document.createElement("div");
  document.body.append(container);
  dispose = render(view, container);
  return container.querySelector<CommandElement>("lu-command")!;
}

function key(target: Element, name: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent("keydown", {
    key: name,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

describe("Command (DOM)", () => {
  it("keeps link focus on the input and restores the current destination when enabled", async () => {
    const rootDisabled = signal(true);
    const disabled = signal(false);
    const href = signal("#first");
    const el = setup(() => (
      <Command.Root disabled={rootDisabled()}>
        <Command.Input aria-label="Search" />
        <Command.List>
          <Command.LinkItem href={href()} disabled={disabled()} value="custom">
            Docs
          </Command.LinkItem>
        </Command.List>
      </Command.Root>
    ));
    await tick();
    const link = el.querySelector("a")!;
    expect(link.hasAttribute("href")).toBe(false);
    expect(link.getAttribute("tabindex")).toBe("-1");
    disabled.set(true);
    rootDisabled.set(false);
    href.set("#next");
    await tick();
    expect(link.hasAttribute("href")).toBe(false);
    disabled.set(false);
    await tick();
    expect(link.getAttribute("href")).toBe("#next");
    expect(link.hasAttribute("aria-disabled")).toBe(false);
    el.input!.focus();
    expect(el.input!.getAttribute("aria-activedescendant")).toBe(link.id);
    expect(document.activeElement).toBe(el.input);
    rootDisabled.set(true);
    await tick();
    expect(link.hasAttribute("href")).toBe(false);
  });

  it("filters by label, value, and keywords, hides empty groups, collapses separators, and toggles Empty", async () => {
    const el = setup(() => (
      <Command.Root>
        <Command.Input aria-label="Search" />
        <Command.List aria-label="Commands">
          <Command.Group>
            <Command.GroupLabel>Files</Command.GroupLabel>
            <Command.Item value="new-file" keywords={["create", "blank"]}>
              New file
              <Command.Shortcut>⌘N</Command.Shortcut>
            </Command.Item>
            <Command.Item value="open-file">Open file</Command.Item>
          </Command.Group>
          <Command.Separator />
          <Command.Group>
            <Command.GroupLabel>Help</Command.GroupLabel>
            <Command.Item value="docs" keywords={["guide", "manual"]}>
              Documentation
            </Command.Item>
          </Command.Group>
        </Command.List>
        <Command.Empty>No results.</Command.Empty>
      </Command.Root>
    ));
    await tick();

    const input = el.input!;
    const empty = document.getElementById(`${el.id}-empty`)!;
    const groups = [...el.querySelectorAll<HTMLElement>('[role="group"]')];
    const sep = el.querySelector<HTMLElement>("[data-separator]")!;

    // Match by keyword: shows only New file & Files group, hides Help group and separator.
    input.value = "create";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(el.querySelector<HTMLElement>('[data-value="new-file"]')!.hidden).toBe(false);
    expect(el.querySelector<HTMLElement>('[data-value="open-file"]')!.hidden).toBe(true);
    expect(groups[0]!.hidden).toBe(false);
    expect(groups[1]!.hidden).toBe(true);
    expect(sep.hidden).toBe(true);
    expect(empty.hidden).toBe(true);

    // No match: shows Empty and hides both groups.
    input.value = "zzzz";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(groups[0]!.hidden).toBe(true);
    expect(groups[1]!.hidden).toBe(true);
    expect(empty.hidden).toBe(false);

    // Clearing restores everything.
    input.value = "";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(empty.hidden).toBe(true);
    expect(groups[0]!.hidden).toBe(false);
    expect(groups[1]!.hidden).toBe(false);
    expect(sep.hidden).toBe(false);
  });

  it("supports custom filter function (excluding Shortcut text from label) and filter='none'", async () => {
    const seen: CommandFilterItem[] = [];
    const customFilter = (item: CommandFilterItem, query: string) => {
      seen.push(item);
      return item.value === query;
    };
    const el = setup(() => (
      <Command.Root filter={customFilter}>
        <Command.Input aria-label="Search" />
        <Command.List>
          <Command.Item value="alpha">
            Alpha action
            <Command.Shortcut>⌘A</Command.Shortcut>
          </Command.Item>
          <Command.Item value="beta">Beta action</Command.Item>
        </Command.List>
      </Command.Root>
    ));
    await tick();

    const input = el.input!;
    input.value = "beta";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(seen.some((item) => item.label === "Alpha action")).toBe(true);
    expect(el.querySelector<HTMLElement>('[data-value="alpha"]')!.hidden).toBe(true);
    expect(el.querySelector<HTMLElement>('[data-value="beta"]')!.hidden).toBe(false);

    // Switching to filter="none" keeps all items visible.
    el.filterFn = undefined;
    el.setAttribute("filter", "none");
    await tick();
    expect(el.querySelector<HTMLElement>('[data-value="alpha"]')!.hidden).toBe(false);
    expect(el.querySelector<HTMLElement>('[data-value="beta"]')!.hidden).toBe(false);
  });

  it("navigates with ArrowDown/Up/Home/End, skips disabled items, wraps with loopFocus, and stops without loopFocus", async () => {
    const el = setup(() => (
      <Command.Root>
        <Command.Input aria-label="Search" />
        <Command.List>
          <Command.Item value="first">First</Command.Item>
          <Command.Item value="skip" disabled>
            Skip
          </Command.Item>
          <Command.Item value="last">Last</Command.Item>
        </Command.List>
      </Command.Root>
    ));
    await tick();

    const input = el.input!;
    input.focus();
    const first = el.querySelector<HTMLElement>('[data-value="first"]')!;
    const last = el.querySelector<HTMLElement>('[data-value="last"]')!;

    expect(first.hasAttribute("data-highlighted")).toBe(true);
    expect(input.getAttribute("aria-activedescendant")).toBe(first.id);

    // Skips disabled middle item.
    key(input, "ArrowDown");
    expect(last.hasAttribute("data-highlighted")).toBe(true);

    // Wraps to first when loopFocus=true (default).
    key(input, "ArrowDown");
    expect(first.hasAttribute("data-highlighted")).toBe(true);

    // End / Home.
    key(input, "End");
    expect(last.hasAttribute("data-highlighted")).toBe(true);
    key(input, "Home");
    expect(first.hasAttribute("data-highlighted")).toBe(true);

    // Disable looping: ArrowUp at first stays on first.
    expect(el).not.toHaveProperty("loop");
    el.loopFocus = false;
    expect(el.getAttribute("data-loop-focus")).toBe("false");
    key(input, "ArrowUp");
    expect(first.hasAttribute("data-highlighted")).toBe(true);

    // Blurring clears highlight in inline mode.
    input.blur();
    expect(first.hasAttribute("data-highlighted")).toBe(false);
    expect(input.hasAttribute("aria-activedescendant")).toBe(false);
  });

  it("executes enabled items on Enter and click, ignores disabled items, and respects Escape in inline mode", async () => {
    const onRootSelect = vi.fn();
    const onItemSelect = vi.fn();
    const onDisabledClick = vi.fn();
    const onValueChange = vi.fn();
    const el = setup(() => (
      <Command.Root onSelect={onRootSelect} onValueChange={onValueChange}>
        <Command.Input aria-label="Search" />
        <Command.List>
          <Command.Item value="run" onSelect={onItemSelect}>
            Run task
          </Command.Item>
          <Command.Item value="dead" disabled onClick={onDisabledClick}>
            Dead
          </Command.Item>
        </Command.List>
      </Command.Root>
    ));
    await tick();

    const input = el.input!;
    input.focus();
    key(input, "Enter");
    expect(onItemSelect).toHaveBeenCalledWith("run");
    expect(onRootSelect).toHaveBeenCalledWith("run");

    // Disabled click is cancelled and never fires user onClick or select.
    el.querySelector<HTMLElement>('[data-value="dead"]')!.click();
    expect(onDisabledClick).not.toHaveBeenCalled();
    expect(onRootSelect).toHaveBeenCalledTimes(1);

    // Escape clears non-empty query and prevents bubbling (keeps parent Dialog open).
    input.value = "run";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    const escWithQuery = key(input, "Escape");
    expect(escWithQuery.defaultPrevented).toBe(true);
    expect(input.value).toBe("");
    expect(onValueChange).toHaveBeenLastCalledWith("");

    // Escape on empty query bubbles so a parent Dialog closes.
    const escEmpty = key(input, "Escape");
    expect(escEmpty.defaultPrevented).toBe(false);
  });

  it("opens and closes popover mode, focuses input, returns focus on Escape, and closes on select", async () => {
    const onOpenChange = vi.fn();
    const onSelect = vi.fn();
    const el = setup(() => (
      <Command.Root onOpenChange={onOpenChange} onSelect={onSelect}>
        <Command.Trigger>Open commands</Command.Trigger>
        <Command.Popup>
          <Command.Input aria-label="Search commands" />
          <Command.List>
            <Command.Item value="copy">Copy link</Command.Item>
            <Command.Item value="stay" closeOnClick={false}>
              Keep open
            </Command.Item>
          </Command.List>
        </Command.Popup>
      </Command.Root>
    ));
    await tick();

    const trigger = el.trigger!;
    const input = el.input!;
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-controls")).toBe(el.popup!.id);
    expect(el.popup!.getAttribute("role")).toBe("dialog");
    expect(input.getAttribute("aria-haspopup")).toBe("listbox");
    expect(input.getAttribute("aria-controls")).toBe(el.list!.id);
    trigger.click();
    expect(el.open).toBe(true);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(input);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    // Selecting an item with closeOnClick={false} keeps popup open.
    el.querySelector<HTMLElement>('[data-value="stay"]')!.click();
    expect(onSelect).toHaveBeenLastCalledWith("stay");
    expect(el.open).toBe(true);

    // Pressing Enter on Copy closes popup and returns focus to trigger.
    key(input, "Home");
    key(input, "Enter");
    expect(onSelect).toHaveBeenLastCalledWith("copy");
    expect(el.open).toBe(false);
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);

    // Escape closes popup and stops bubbling.
    trigger.click();
    expect(el.open).toBe(true);
    const esc = key(input, "Escape");
    expect(esc.defaultPrevented).toBe(true);
    expect(el.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });
});
