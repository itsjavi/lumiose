import { renderToString } from "lumiose";
import { expect, it } from "vitest";
import { Accordion, Combobox, Dialog, Menu, Tooltip } from "./index.ts";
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
