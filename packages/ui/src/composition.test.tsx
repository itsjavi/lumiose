import { renderToString } from "lumiose";
import { expect, it } from "vitest";
import { Accordion, Button, Combobox, Dialog, Menu, Pagination, Tooltip } from "./index.ts";
import { attrs } from "./test/html.ts";

it("registers custom headings and descriptions before naming a dialog", async () => {
  const html = await renderToString(() => (
    <Dialog.Root>
      <Dialog.Popup>
        <Dialog.Title id="name" render="h4" class="heading">
          Details
        </Dialog.Title>
        <Dialog.Description id="summary" render={(p) => <span {...p} />}>
          Summary
        </Dialog.Description>
      </Dialog.Popup>
    </Dialog.Root>
  ));
  expect(attrs(html, "dialog")).toMatchObject({
    "aria-labelledby": "name",
    "aria-describedby": "summary",
  });
  expect(attrs(html, "h4")).toMatchObject({ class: "heading", id: "name" });
  expect(attrs(html, "span").id).toBe("summary");
});

it("keeps an explicit heading level and panel references", async () => {
  const html = await renderToString(() => (
    <Accordion.Root>
      <Accordion.Item>
        <Accordion.Header render="h2" aria-level={4}>
          <Accordion.Trigger>Title</Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Panel render="section">Body</Accordion.Panel>
      </Accordion.Item>
    </Accordion.Root>
  ));
  expect(attrs(html, "h2")["aria-level"]).toBe("4");
  expect(attrs(html, "section").id).toBe(attrs(html, "summary")["aria-controls"]);
});

it("forwards the listbox id, option value and selected state to list markup", async () => {
  const html = await renderToString(() => (
    <Combobox.Root defaultValue="ber">
      <Combobox.Input />
      <Combobox.List render="ul">
        <Combobox.Item render="li" value="ber">
          Berlin
        </Combobox.Item>
      </Combobox.List>
    </Combobox.Root>
  ));
  expect(attrs(html, "ul")).toMatchObject({
    role: "listbox",
    id: attrs(html, "input")["aria-controls"],
  });
  expect(attrs(html, "li")).toMatchObject({
    role: "option",
    "aria-selected": "true",
    "data-value": "ber",
  });
});

it("shares an action with a tooltip without losing either anchor or description", async () => {
  const html = await renderToString(() => (
    <Menu.Root>
      <Tooltip.Root>
        <Tooltip.Trigger aria-describedby="hint" render={(p) => <Menu.Trigger {...p} />}>
          Open
        </Tooltip.Trigger>
        <Tooltip.Popup>Choose</Tooltip.Popup>
      </Tooltip.Root>
      <Menu.Popup>Actions</Menu.Popup>
    </Menu.Root>
  ));
  const button = attrs(html, "button");
  expect(button.type).toBe("button");
  expect(button["aria-describedby"]).toBe(attrs(html, "span").id + " hint");
  expect(button.style).toMatch(/anchor-name:\s*--lu-[\w-]+,\s*--lu-[\w-]+/);
  expect(html.match(/<button/g)).toHaveLength(1);
});

it("omits button defaults from tooltip links", async () => {
  const html = await renderToString(() => (
    <Tooltip.Root>
      <Tooltip.Trigger render="a" href="/guide">
        Guide
      </Tooltip.Trigger>
      <Tooltip.Popup>Learn more</Tooltip.Popup>
    </Tooltip.Root>
  ));
  expect(attrs(html, "a")).not.toHaveProperty("type");
  expect(html).not.toContain("<button");
});

function Design(props: JSX.IntrinsicElements["button"]) {
  return <button {...props} class={["design", props.class]} />;
}

it("forwards native commands and button-only form props to a design button", async () => {
  const html = await renderToString(() => (
    <Dialog.Root>
      <Dialog.Trigger class="edit" render={Design}>
        Edit
      </Dialog.Trigger>
      <Dialog.Popup>
        <Button type="submit" form="editor" disabled render={Design}>
          Apply
        </Button>
        <Dialog.Close render={Design}>Cancel</Dialog.Close>
      </Dialog.Popup>
    </Dialog.Root>
  ));
  expect(attrs(html, "button")).toMatchObject({
    class: "design edit",
    command: "show-modal",
    commandfor: attrs(html, "dialog").id,
  });
  expect(attrs(html, "button", (a) => a.type === "submit")).toMatchObject({
    form: "editor",
    disabled: "",
  });
  expect(attrs(html, "button", (a) => a.command === "close").commandfor).toBe(
    attrs(html, "dialog").id,
  );
});

it("gives a non-native trigger its initial disabled state without button attributes", async () => {
  const html = await renderToString(() => (
    <Button disabled nativeButton={false} render={(p) => <div {...p} />}>
      Save
    </Button>
  ));
  expect(attrs(html, "div")).toEqual({
    "data-non-native-button": "",
    role: "button",
    tabindex: "-1",
    "aria-disabled": "true",
  });
});

it("types pagination controls according to the presence of href", async () => {
  const html = await renderToString(() => (
    <Pagination.Root>
      <Pagination.Previous render={(p) => <button {...p} />} />
      <Pagination.Next href="/next" render={(p) => <a {...p} />} />
    </Pagination.Root>
  ));
  expect(attrs(html, "button").type).toBe("button");
  expect(attrs(html, "a").href).toBe("/next");
});
