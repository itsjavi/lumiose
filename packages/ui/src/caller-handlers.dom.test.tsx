// @vitest-environment happy-dom
// A caller's native handler on a part runs together with the part's own (TASK-652). A part spreads
// the caller's props and sets its own `on:x` after them, which used to drop the caller's `on:x`
// without an error. Now both run once on the same event, the caller's first, inside one batch.
import { flush, signal } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Accordion } from "./accordion/accordion.tsx";
import { Avatar } from "./avatar/avatar.tsx";
import { Checkbox } from "./checkbox/checkbox.tsx";
import { Collapsible } from "./collapsible/collapsible.tsx";
import { Dialog } from "./dialog/dialog.tsx";
import { Input } from "./input/input.tsx";
import { Radio, RadioGroup } from "./radio-group/radio-group.tsx";
import { Select } from "./select/select.tsx";
import { Switch } from "./switch/switch.tsx";
import { Textarea } from "./textarea/textarea.tsx";
import { Toggle } from "./toggle/toggle.tsx";

let dispose: (() => void) | undefined;

function mount(view: () => JSX.Element): HTMLElement {
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(view, container);
  flush();
  return container;
}

afterEach(() => {
  dispose?.();
  document.body.innerHTML = "";
});

/** A `toggle` event as the browser fires it on `<details>`, `<dialog>` and popovers. */
function toggle(element: Element, newState: "open" | "closed"): void {
  const event = Object.assign(new Event("toggle"), {
    oldState: newState === "open" ? "closed" : "open",
    newState,
  });
  element.dispatchEvent(event);
}

/** Sets a control's value and fires the event an edit fires. */
function edit(element: HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement, value: string) {
  element.value = value;
  element.dispatchEvent(new Event(element instanceof HTMLSelectElement ? "change" : "input"));
}

interface Case {
  name: string;
  /** Renders the part; `caller` goes to the part's `on:x`, `callback` to the component's. */
  view: (caller: (event: Event) => void, callback: (detail: unknown) => void) => JSX.Element;
  /** Fires the event on the rendered part. */
  fire: (container: HTMLElement) => void;
  /** What the component's callback hears. */
  heard: unknown;
}

const cases: Case[] = [
  {
    name: "Input on:input + onValueChange",
    view: (caller, callback) => (
      <Input aria-label="Name" on:input={caller} onValueChange={callback} />
    ),
    fire: (container) => edit(container.querySelector("input")!, "Ada"),
    heard: "Ada",
  },
  {
    name: "Textarea on:input + onValueChange",
    view: (caller, callback) => (
      <Textarea aria-label="Note" on:input={caller} onValueChange={callback} />
    ),
    fire: (container) => edit(container.querySelector("textarea")!, "Hi"),
    heard: "Hi",
  },
  {
    name: "Switch.Root on:change + onCheckedChange",
    view: (caller, callback) => (
      <Switch.Root aria-label="Wi-Fi" on:change={caller} onCheckedChange={callback} />
    ),
    fire: (container) => container.querySelector("input")!.click(),
    heard: true,
  },
  {
    name: "Checkbox.Root on:change + onCheckedChange",
    view: (caller, callback) => (
      <Checkbox.Root aria-label="Agree" on:change={caller} onCheckedChange={callback} />
    ),
    fire: (container) => container.querySelector("input")!.click(),
    heard: true,
  },
  {
    name: "Select.Root on:change + onValueChange",
    view: (caller, callback) => (
      <Select.Root aria-label="Fruit" on:change={caller} onValueChange={callback}>
        <Select.Item value="apple">Apple</Select.Item>
        <Select.Item value="pear">Pear</Select.Item>
      </Select.Root>
    ),
    fire: (container) => edit(container.querySelector("select")!, "pear"),
    heard: "pear",
  },
  {
    name: "RadioGroup on:change + onValueChange",
    view: (caller, callback) => (
      <RadioGroup aria-label="Size" on:change={caller} onValueChange={callback}>
        <Radio.Root value="s" aria-label="Small" />
        <Radio.Root value="l" aria-label="Large" />
      </RadioGroup>
    ),
    fire: (container) => container.querySelectorAll("input")[1]!.click(),
    heard: "l",
  },
  {
    name: "Dialog.Popup on:toggle + Root onOpenChange",
    view: (caller, callback) => (
      <Dialog.Root onOpenChange={callback}>
        <Dialog.Popup on:toggle={caller}>Hello</Dialog.Popup>
      </Dialog.Root>
    ),
    fire: (container) => toggle(container.querySelector("dialog")!, "open"),
    heard: true,
  },
  {
    name: "Collapsible.Root on:toggle + onOpenChange",
    view: (caller, callback) => (
      <Collapsible.Root on:toggle={caller} onOpenChange={callback}>
        <Collapsible.Trigger>More</Collapsible.Trigger>
        <Collapsible.Panel>Details</Collapsible.Panel>
      </Collapsible.Root>
    ),
    fire: (container) => toggle(container.querySelector("details")!, "open"),
    heard: true,
  },
  {
    name: "Accordion.Item on:toggle + Root onValueChange",
    view: (caller, callback) => (
      <Accordion.Root onValueChange={callback}>
        <Accordion.Item value="a" on:toggle={caller}>
          <Accordion.Trigger>A</Accordion.Trigger>
          <Accordion.Panel>Alpha</Accordion.Panel>
        </Accordion.Item>
      </Accordion.Root>
    ),
    fire: (container) => toggle(container.querySelector("details")!, "open"),
    heard: ["a"],
  },
  {
    name: "Toggle on:click + onPressedChange",
    view: (caller, callback) => (
      <Toggle aria-label="Bold" on:click={caller} onPressedChange={callback}>
        B
      </Toggle>
    ),
    fire: (container) => container.querySelector("button")!.click(),
    heard: true,
  },
  {
    name: "Avatar.Image on:loadingstatuschange + onLoadingStatusChange",
    view: (caller, callback) => (
      <Avatar.Root>
        <Avatar.Image alt="Ada" on:loadingstatuschange={caller} onLoadingStatusChange={callback} />
      </Avatar.Root>
    ),
    fire: (container) =>
      container
        .querySelector("img")!
        .dispatchEvent(new CustomEvent("loadingstatuschange", { detail: { status: "loaded" } })),
    heard: "loaded",
  },
];

describe("a caller's native handler on a part", () => {
  it.each(cases)("$name: both run once, the caller's first", ({ view, fire, heard }) => {
    const calls: unknown[] = [];
    const container = mount(() =>
      view(
        (event) => calls.push(["caller", event.type]),
        (detail) => calls.push(["callback", detail]),
      ),
    );
    calls.length = 0;
    fire(container);
    expect(calls).toEqual([
      ["caller", expect.any(String)],
      ["callback", heard],
    ]);
  });

  it("runs the part's handler when there is no caller's", () => {
    const heard: string[] = [];
    const container = mount(() => (
      <Input aria-label="Name" onValueChange={(value) => heard.push(value)} />
    ));
    edit(container.querySelector("input")!, "Ada");
    expect(heard).toEqual(["Ada"]);
  });

  it("renders what both write before the event returns, in one batch", () => {
    const typed = signal("");
    const count = signal(0);
    const renders: string[] = [];
    const container = mount(() => (
      <>
        <Input
          aria-label="Name"
          on:input={() => count.set(count() + 1)}
          onValueChange={(value) => typed.set(value)}
        />
        <output>{(renders.push(`${typed()} ${count()}`), `${typed()} ${count()}`)}</output>
      </>
    ));
    renders.length = 0;
    edit(container.querySelector("input")!, "Ada");
    expect(container.querySelector("output")!.textContent).toBe("Ada 1");
    expect(renders).toEqual(["Ada 1"]);
  });

  it("runs the part's handler when the caller's throws, and the error propagates", () => {
    const heard: boolean[] = [];
    const container = mount(() => (
      <Switch.Root
        aria-label="Wi-Fi"
        on:change={() => {
          throw new Error("caller");
        }}
        onCheckedChange={(checked) => heard.push(checked)}
      />
    ));
    // happy-dom rethrows a listener's error from `dispatchEvent`; a browser reports it instead.
    expect(() => container.querySelector("input")!.click()).toThrow("caller");
    expect(heard).toEqual([true]);
  });

  it("calls a caller's handler with the element as `this`", () => {
    const selves: unknown[] = [];
    let target: unknown;
    const container = mount(() => (
      <Input
        aria-label="Name"
        on:input={function (this: unknown, event) {
          selves.push(this);
          target = event.currentTarget;
        }}
      />
    ));
    const input = container.querySelector("input")!;
    edit(input, "Ada");
    expect(target).toBe(input);
    expect(selves).toEqual([input]);
  });

  it("throws both errors when the caller's handler and the part's own throw", () => {
    const container = mount(() => (
      <Input
        aria-label="Name"
        on:input={() => {
          throw new Error("caller");
        }}
        onValueChange={() => {
          throw new Error("part");
        }}
      />
    ));
    let thrown: unknown;
    try {
      edit(container.querySelector("input")!, "Ada");
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeInstanceOf(AggregateError);
    expect((thrown as AggregateError).errors).toEqual([new Error("caller"), new Error("part")]);
  });

  it("throws the part's error alone when only the part's own throws", () => {
    const container = mount(() => (
      <Input
        aria-label="Name"
        on:input={() => {}}
        onValueChange={() => {
          throw new Error("part");
        }}
      />
    ));
    expect(() => edit(container.querySelector("input")!, "Ada")).toThrow(new Error("part"));
  });

  it("keeps the listener across prop changes and calls the latest handler", () => {
    const calls: string[] = [];
    const label = signal("Name");
    const handler = signal<((event: Event) => void) | undefined>(() => {
      calls.push("first");
    });
    const container = mount(() => (
      <Input aria-label={label()} on:input={handler()} onValueChange={() => calls.push("part")} />
    ));
    const input = container.querySelector("input")!;
    const add = vi.spyOn(input, "addEventListener");
    const remove = vi.spyOn(input, "removeEventListener");
    edit(input, "a");
    label.set("Full name");
    flush();
    expect(input.getAttribute("aria-label")).toBe("Full name");
    expect(add).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();

    handler.set(() => {
      calls.push("second");
    });
    flush();
    edit(input, "ab");
    handler.set(undefined);
    flush();
    edit(input, "abc");
    expect(calls).toEqual(["first", "part", "second", "part", "part"]);
    expect(add).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });

  it("lets a caller's on:click cancel a Toggle's press with preventDefault()", () => {
    const pressed: boolean[] = [];
    const container = mount(() => (
      <Toggle
        aria-label="Bold"
        on:click={(event) => event.preventDefault()}
        onPressedChange={(next) => pressed.push(next)}
      >
        B
      </Toggle>
    ));
    const button = container.querySelector("button")!;
    button.click();
    expect(pressed).toEqual([]);
    expect(button.getAttribute("aria-pressed")).toBe("false");
  });
});
