// Server HTML tests for InlineAutocomplete (TASK-636): compound parts, triggers serialization,
// multi-trigger List/Group `data-trigger`, FieldContext wiring, ARIA roles, and `notInside` guards.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Field } from "../field/field.tsx";
import { Form } from "../form/form.tsx";
import { attrs } from "../test/html.ts";
import { InlineAutocomplete } from "./inline-autocomplete.tsx";

describe("InlineAutocomplete on the server", () => {
  it("wires Root, Textarea, Popup, multi-trigger Groups, Item and Empty with ARIA", async () => {
    const html = await renderToString(() => (
      <Form method="post" errors={{ msg: "Required." }}>
        <Field.Root name="msg">
          <Field.Label>Message</Field.Label>
          <InlineAutocomplete.Root
            triggers={["@", "/", "$"]}
            filter="startsWith"
            insertSpace={false}
            autoHighlight={false}
            limit={5}
            class="lu-inline-autocomplete"
          >
            <InlineAutocomplete.Textarea autoResize placeholder="Type @ or /" />
            <InlineAutocomplete.Popup>
              <InlineAutocomplete.List>
                <InlineAutocomplete.Group trigger="@">
                  <InlineAutocomplete.GroupLabel>People</InlineAutocomplete.GroupLabel>
                  <InlineAutocomplete.Item value="@ada" keywords="mathematician">
                    Ada Lovelace
                  </InlineAutocomplete.Item>
                </InlineAutocomplete.Group>
                <InlineAutocomplete.Group trigger="/">
                  <InlineAutocomplete.GroupLabel>Commands</InlineAutocomplete.GroupLabel>
                  <InlineAutocomplete.Item value="/help" disabled>
                    Help
                  </InlineAutocomplete.Item>
                </InlineAutocomplete.Group>
              </InlineAutocomplete.List>
              <InlineAutocomplete.Empty>No matches.</InlineAutocomplete.Empty>
            </InlineAutocomplete.Popup>
          </InlineAutocomplete.Root>
          <Field.Error />
        </Field.Root>
      </Form>
    ));

    const root = attrs(html, "lu-inline-autocomplete");
    const area = attrs(html, "textarea");
    const popup = attrs(html, "div", (a) => a.popover === "manual");
    const list = attrs(html, "div", (a) => a.role === "listbox");
    const peopleGroup = attrs(html, "div", (a) => a.role === "group" && a["data-trigger"] === "@");
    const empty = attrs(html, "div", (a) => a.id === `${root.id}-empty`);
    const ada = attrs(html, "div", (a) => a["data-value"] === "@ada");
    const help = attrs(html, "div", (a) => a["data-value"] === "/help");

    expect(root).toMatchObject({
      class: "lu-inline-autocomplete",
      "data-triggers": JSON.stringify(["@", "/", "$"]).replaceAll('"', "&quot;"),
      filter: "startsWith",
      "insert-space": "false",
      "auto-highlight": "false",
      limit: "5",
    });
    expect(area).not.toHaveProperty("role");
    expect(area).not.toHaveProperty("aria-expanded");
    expect(area).not.toHaveProperty("aria-haspopup");
    expect(area).toMatchObject({
      "aria-autocomplete": "list",
      "aria-controls": list.id,
      "aria-invalid": "true",
      "data-inline-control": "",
      "data-auto-resize": "",
      name: "msg",
    });
    expect(popup).toMatchObject({
      id: `${root.id}-popup`,
      "data-side": "bottom",
      "data-align": "start",
    });
    expect(popup.style ?? "").not.toContain("position-anchor");
    expect(peopleGroup["aria-labelledby"]).toBeTruthy();
    expect(empty).toMatchObject({ role: "status", hidden: "" });
    expect(ada).toMatchObject({ role: "option", "data-keywords": "mathematician" });
    expect(help).toMatchObject({ role: "option", "aria-disabled": "true" });
  });

  it("gives separate multi-trigger Lists distinct ids and keeps standalone List as popover", async () => {
    const multi = await renderToString(() => (
      <InlineAutocomplete.Root triggers={["@", "/"]}>
        <InlineAutocomplete.Input />
        <InlineAutocomplete.Popup>
          <InlineAutocomplete.List trigger="@">
            <InlineAutocomplete.Item value="@ada">Ada</InlineAutocomplete.Item>
          </InlineAutocomplete.List>
          <InlineAutocomplete.List trigger="/">
            <InlineAutocomplete.Item value="/help">Help</InlineAutocomplete.Item>
          </InlineAutocomplete.List>
        </InlineAutocomplete.Popup>
      </InlineAutocomplete.Root>
    ));
    expect(attrs(multi, "input")).toMatchObject({
      role: "combobox",
      "aria-expanded": "false",
      "aria-haspopup": "listbox",
    });
    const lists = [...multi.matchAll(/<div\b[^>]*role="?listbox"?[^>]*>/g)].map((m) =>
      attrs(m[0], "div"),
    );
    expect(lists).toHaveLength(2);
    expect(lists[0]!.id).not.toBe(lists[1]!.id);
    expect(lists.map((l) => l["data-trigger"])).toEqual(["@", "/"]);

    const standalone = await renderToString(() => (
      <InlineAutocomplete.Root>
        <InlineAutocomplete.Input />
        <InlineAutocomplete.List side="top" align="end">
          <InlineAutocomplete.Item value="@ada">Ada</InlineAutocomplete.Item>
        </InlineAutocomplete.List>
      </InlineAutocomplete.Root>
    ));
    expect(attrs(standalone, "div", (a) => a.role === "listbox")).toMatchObject({
      popover: "manual",
      "data-side": "top",
      "data-align": "end",
    });
  });

  it("throws when parts render outside their required parent", async () => {
    await expect(renderToString(() => <InlineAutocomplete.Input />)).rejects.toThrow(
      "InlineAutocomplete.Root",
    );
    await expect(
      renderToString(() => (
        <InlineAutocomplete.Root>
          <InlineAutocomplete.GroupLabel>Orphan</InlineAutocomplete.GroupLabel>
        </InlineAutocomplete.Root>
      )),
    ).rejects.toThrow("InlineAutocomplete.Group");
  });
});
