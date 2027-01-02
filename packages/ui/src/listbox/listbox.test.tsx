import { renderToString, signal } from "lumiose";
import { expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { Listbox } from "./listbox.tsx";

it("names the list and group and submits only the enabled initial selection", async () => {
  const html = await renderToString(() => (
    <Listbox.Root name="tags" multiple defaultValue={["a", "b", "missing"]}>
      <Listbox.Label id="tags-title">Tags</Listbox.Label>
      <Listbox.List>
        <Listbox.Group>
          <Listbox.GroupLabel id="letters">Letters</Listbox.GroupLabel>
          <Listbox.Item value="a">A</Listbox.Item>
          <Listbox.Item disabled value="b">
            B
          </Listbox.Item>
          <Listbox.Item value="c">C</Listbox.Item>
        </Listbox.Group>
      </Listbox.List>
    </Listbox.Root>
  ));
  expect(attrs(html, "div", (a) => a.role === "listbox")).toMatchObject({
    "aria-labelledby": "tags-title",
    "aria-multiselectable": "true",
    tabindex: "0",
  });
  expect(attrs(html, "div", (a) => a.role === "group")["aria-labelledby"]).toBe("letters");
  expect(attrs(html, "div", (a) => a["data-value"] === "b")).toMatchObject({
    "aria-disabled": "true",
    "aria-selected": "false",
  });
  expect(html.match(/<input\b/g)).toHaveLength(1);
  expect(attrs(html, "input")).toMatchObject({ name: "tags", type: "hidden", value: "a" });
});

it("respects the bound single value and disables its fallback with the control", async () => {
  const html = await renderToString(() => (
    <Listbox.Root name="day" disabled defaultValue="fri" bind:value={signal("mon")}>
      <Listbox.List aria-label="Day">
        <Listbox.Item value="fri">Friday</Listbox.Item>
        <Listbox.Item value="mon">Monday</Listbox.Item>
      </Listbox.List>
    </Listbox.Root>
  ));
  expect(attrs(html, "div")).toMatchObject({
    "aria-label": "Day",
    "aria-disabled": "true",
    tabindex: "-1",
  });
  expect(attrs(html, "input")).toMatchObject({ value: "mon", disabled: "" });
  expect(html).not.toContain("aria-multiselectable");
});

export function Types() {
  return (
    <>
      <Listbox.Root multiple bind:value={signal<string[]>([])} />
      {/* @ts-expect-error Single selection takes one string. */}
      <Listbox.Root value={["one"]} />
      {/* @ts-expect-error Multiple selection requires an array. */}
      <Listbox.Root multiple value="one" />
    </>
  );
}
