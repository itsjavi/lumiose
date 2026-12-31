// VirtualList, VirtualGrid and VirtualTable on the server (TASK-565): the first `initial` items in
// flow, with their ARIA and keys' content, the list's and the table's rest of the height reserved,
// no placement before mount, and the table's empty row.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { VirtualGrid, VirtualList, VirtualTable } from "./virtual.tsx";

const people = (count: number) =>
  Array.from({ length: count }, (_, i) => ({ id: `p${i}`, name: `Person ${i}` }));

describe("the virtualizer's components on the server", () => {
  it("fills a viewport by default and includes gaps and variable row estimates", async () => {
    const items = people(1000);
    const list = await renderToString(() => (
      <VirtualList items={items} itemKey={(p) => p.id} size={40} gap={10}>
        {(row) => row.item.name}
      </VirtualList>
    ));
    expect([...list.matchAll(/<li\b/g)]).toHaveLength(18);
    expect(list).toContain("row-gap:10px");
    expect(list).toContain("padding-block-end:49100px");

    const grid = await renderToString(() => (
      <VirtualGrid
        items={items}
        itemKey={(p) => p.id}
        size={(row) => (row % 2 ? 60 : 40)}
        columns={4}
      >
        {(cell) => cell.item.name}
      </VirtualGrid>
    ));
    expect([...grid.matchAll(/<li\b/g)]).toHaveLength(72);
    expect(grid).toContain("repeat(4, minmax(0, 1fr))");
    expect(grid).toContain("padding-block-end:11600px");

    const table = await renderToString(() => (
      <VirtualTable items={items} itemKey={(p) => p.id} size={30}>
        {(row) => <td>{row.item.name}</td>}
      </VirtualTable>
    ));
    expect([...table.matchAll(/data-row=/g)]).toHaveLength(30);
    expect(table).toContain("height:29100px");
  });

  it("reserves the entire height with an explicit zero and bounds tiny estimates", async () => {
    const items = people(1000);
    const list = (initial?: number) =>
      renderToString(() => (
        <VirtualList items={items} itemKey={(p) => p.id} size={1} initial={initial}>
          {(row) => row.item.name}
        </VirtualList>
      ));
    const empty = await list(0);
    expect(empty).not.toContain("<li");
    expect(empty).toContain("padding-block-end:1000px");
    expect([...(await list()).matchAll(/<li\b/g)]).toHaveLength(256);
  });

  it("VirtualList renders its first items in flow, and reserves the rest of its height", async () => {
    const html = await renderToString(() => (
      <VirtualList
        class="people"
        aria-label="People"
        items={people(100)}
        itemKey={(person) => person.id}
        size={40}
        initial={3}
        itemProps={(person) => ({ "data-id": person.id })}
      >
        {(row) => (
          <span>
            {row.index}: {row.item.name}
          </span>
        )}
      </VirtualList>
    ));
    expect(attrs(html, "ul")).toEqual({
      class: "people",
      "aria-label": "People",
      style: expect.stringContaining(`padding-block-end:${97 * 40}px`),
    });
    expect([...html.matchAll(/<li\b/g)]).toHaveLength(3);
    expect(attrs(html, "li")).toEqual({
      "data-id": "p0",
      "data-row": "0",
      "aria-setsize": "100",
      "aria-posinset": "1",
      style: "height:40px",
    });
    expect(html).toContain("<span>2: Person 2</span>");
  });

  it("VirtualGrid lays out whole rows and sizes the tail from the container width", async () => {
    const html = await renderToString(() => (
      <VirtualGrid
        style={{ margin: "0" }}
        items={people(50)}
        itemKey={(person) => person.id}
        minItemWidth={96}
        minColumns={2}
        gap={8}
        columnGap={12}
        size={120}
        initial={5}
      >
        {(cell) => cell.item.name}
      </VirtualGrid>
    ));
    const { style } = attrs(html, "ul");
    expect(style).toContain("margin:0");
    expect(style).toContain("repeat(auto-fill");
    expect(style).toContain("column-gap:12px");
    expect(style).toContain("row-gap:8px");
    const tail = attrs(html, "li", (a) => "data-spacer" in a);
    expect(tail["aria-hidden"]).toBe("true");
    expect(tail.style).toContain("100cqi + 12px");
    expect(tail.style).toContain("* 128px");
    // 5 items in rows of `minColumns` (2) make 3 rows: 6 items.
    expect([...html.matchAll(/aria-posinset=/g)]).toHaveLength(6);
    expect(attrs(html, "li", (a) => a["aria-posinset"] === "6")).toEqual({
      "data-row": "2",
      "aria-setsize": "50",
      "aria-posinset": "6",
      style: "height:120px",
    });
  });

  it("sizes responsive rows in CSS when the estimate depends on the row", async () => {
    const html = await renderToString(() => (
      <VirtualGrid
        items={people(100)}
        itemKey={(p) => p.id}
        minItemWidth={100}
        size={(row) => (row % 2 ? 80 : 40)}
        initial={4}
      >
        {(row) => row.item.name}
      </VirtualGrid>
    ));
    expect(attrs(html, "ul").style).toContain(
      "grid-auto-rows:minmax(40px, auto) minmax(80px, auto)",
    );
    expect(attrs(html, "li").style).toBe("height:100%");
    expect(attrs(html, "li", (a) => "data-spacer" in a).style).toContain("* 60px");
  });

  it("VirtualTable renders its head, its first rows and a spacer for the rest", async () => {
    const html = await renderToString(() => (
      <VirtualTable
        aria-label="People"
        items={people(1000)}
        itemKey={(person) => person.id}
        size={20}
        initial={2}
        colSpan={2}
        head={
          <thead>
            <tr aria-rowindex={1}>
              <th scope="col">Name</th>
            </tr>
          </thead>
        }
      >
        {(row) => <td>{row.item.name}</td>}
      </VirtualTable>
    ));
    expect(attrs(html, "table")).toEqual({ "aria-label": "People", "aria-rowcount": "1001" });
    expect(attrs(html, "tr", (a) => a["data-row"] === "1")).toEqual({
      "data-row": "1",
      "aria-rowindex": "3",
      style: "height:20px",
    });
    expect(attrs(html, "tr", (a) => "data-spacer" in a)).toEqual({
      "aria-hidden": "true",
      "data-spacer": "",
    });
    expect(attrs(html, "td", (a) => "colspan" in a)).toEqual({
      colspan: "2",
      style: `padding:0;border:0;height:${998 * 20}px`,
    });

    const empty = await renderToString(() => (
      <VirtualTable
        items={[] as { id: string }[]}
        itemKey={(item) => item.id}
        size={20}
        empty={
          <tr>
            <td>Nobody</td>
          </tr>
        }
      >
        {() => <td />}
      </VirtualTable>
    ));
    expect(empty).toContain("<td>Nobody</td>");
    expect(empty).not.toContain("data-spacer");
  });
});
