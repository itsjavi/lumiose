import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { ButtonGroup } from "../themed/button-group.tsx";
import { Kbd, KbdGroup } from "../themed/kbd.tsx";
import { Empty } from "../themed/empty.tsx";
import { Label } from "../themed/label.tsx";
import { Skeleton } from "../themed/skeleton.tsx";
import { Table } from "../themed/table.tsx";
import { attrs } from "./test/html.ts";

describe("themed patterns", () => {
  it("keeps the keys and their separators in order", async () => {
    const html = await renderToString(() => (
      <KbdGroup class="shortcut">
        <Kbd class="modifier">Ctrl</Kbd>+<Kbd>K</Kbd>
      </KbdGroup>
    ));
    expect(html).toBe(
      '<span class="lu-kbd-group shortcut"><kbd class="lu-kbd modifier">Ctrl</kbd>+<kbd class="lu-kbd">K</kbd></span>',
    );
  });

  it("labels the button group and only marks a vertical orientation", async () => {
    const html = await renderToString(() => (
      <>
        <ButtonGroup aria-label="Period" orientation="horizontal">
          Day
        </ButtonGroup>
        <ButtonGroup class="range" aria-labelledby="zoom" orientation="vertical">
          Zoom in
        </ButtonGroup>
      </>
    ));
    expect(attrs(html, "div")).toEqual({
      class: "lu-button-group",
      role: "group",
      "aria-label": "Period",
    });
    expect(attrs(html, "div", (a) => !!a["aria-labelledby"])).toEqual({
      class: "lu-button-group range",
      "aria-labelledby": "zoom",
      role: "group",
      "data-orientation": "vertical",
    });
    expect(html).toContain(">Zoom in</div>");
  });

  it("keeps the native label association and uses a flag for disabled styling", async () => {
    const html = await renderToString(() => (
      <>
        <Label for="query" disabled={false}>
          Search
        </Label>
        <Label for="token" disabled class="muted">
          Token
        </Label>
      </>
    ));
    expect(attrs(html, "label")).toEqual({ for: "query", class: "lu-label" });
    expect(attrs(html, "label", (a) => a.for === "token")).toEqual({
      for: "token",
      class: "lu-label muted",
      "data-disabled": "",
    });
    expect(html).toContain(">Token</label>");
  });

  it("wraps a native table in a labelled keyboard stop and maps the cell and row props", async () => {
    const html = await renderToString(() => (
      <Table.Root class="invoices" aria-labelledby="title">
        <caption id="title">Invoices</caption>
        <tbody>
          <Table.Row selected>
            <Table.Head scope="row" align="center">
              One
            </Table.Head>
            <Table.Cell align="end">42</Table.Cell>
          </Table.Row>
          <Table.Row selected={false}>
            <Table.Cell align="start">Two</Table.Cell>
          </Table.Row>
        </tbody>
      </Table.Root>
    ));
    expect(attrs(html, "div")).toEqual({
      class: "lu-table invoices",
      role: "region",
      tabindex: "0",
      "aria-labelledby": "title",
    });
    expect(attrs(html, "caption")).toEqual({ id: "title" });
    expect(html).toMatch(/<table><caption [^>]+>Invoices<\/caption><tbody>/);
    expect(attrs(html, "tr")).toEqual({ "data-selected": "" });
    expect(attrs(html, "th")).toEqual({ scope: "row", "data-align": "center" });
    expect(attrs(html, "td")).toEqual({ "data-align": "end" });
    expect(html).toContain("<tr><td>Two</td></tr></tbody></table></div>");
  });

  it("exposes one named busy status and hides each decorative item", async () => {
    const html = await renderToString(() => (
      <Skeleton.Root aria-label="Loading profile" class="profile">
        <Skeleton.Item shape="circle" class="avatar" />
        <Skeleton.Item />
      </Skeleton.Root>
    ));
    expect(attrs(html, "div")).toEqual({
      class: "profile",
      role: "status",
      "aria-busy": "true",
      "aria-label": "Loading profile",
    });
    expect(html.match(/role=/g)).toHaveLength(1);
    expect(attrs(html, "div", (a) => a["data-shape"] === "circle")).toEqual({
      class: "lu-skeleton avatar",
      "data-shape": "circle",
      "aria-hidden": "true",
    });
    expect(attrs(html, "div", (a) => a.class === "lu-skeleton")).toEqual({
      class: "lu-skeleton",
      "aria-hidden": "true",
    });
  });

  it("uses the loading translation unless the status already has a name", async () => {
    const localized = await renderToString(() => <Skeleton.Root lang="es-MX" />);
    expect(attrs(localized, "div")["aria-label"]).toBe("Cargando");
    const fallback = await renderToString(() => <Skeleton.Root />);
    expect(attrs(fallback, "div")["aria-label"]).toBe("Loading");
    const labelled = await renderToString(() => <Skeleton.Root aria-labelledby="title" />);
    expect(attrs(labelled, "div")).toEqual({
      role: "status",
      "aria-busy": "true",
      "aria-labelledby": "title",
    });
  });
});

it("keeps Empty static by default and forwards title wiring to tags and functions", async () => {
  const html = await renderToString(() => (
    <Empty.Root class="results">
      <Empty.Header>
        <Empty.Media variant="icon">Icon</Empty.Media>
        <Empty.Title>Nothing here</Empty.Title>
        <Empty.Description>Clear the filter.</Empty.Description>
      </Empty.Header>
      <Empty.Content>
        <button type="button">Clear</button>
      </Empty.Content>
    </Empty.Root>
  ));
  expect(attrs(html, "div")).toEqual({ class: "lu-empty results" });
  expect(attrs(html, "div", (a) => a["data-variant"] === "icon")).toBeTruthy();
  expect(attrs(html, "h3")).toHaveProperty("data-title");
  const live = await renderToString(() => (
    <Empty.Root role="status">
      <Empty.Title render="h2" id="heading">
        Heading
      </Empty.Title>
      <Empty.Title render={(props) => <p {...props} />} class="title">
        Message
      </Empty.Title>
    </Empty.Root>
  ));
  expect(attrs(live, "div").role).toBe("status");
  expect(attrs(live, "h2").id).toBe("heading");
  expect(attrs(live, "p")).toMatchObject({ class: "title", "data-title": "" });
  expect(live).toContain("Message");
});
