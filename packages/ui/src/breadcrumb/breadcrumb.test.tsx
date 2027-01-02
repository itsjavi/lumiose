// Server HTML of Breadcrumb (TASK-631): `<nav aria-label="Breadcrumb">`, ordered list `<ol>`,
// ancestor links, `<span aria-current="page">` for the current page, `aria-hidden` separators and
// ellipsis, and custom labels/separators.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { Breadcrumb } from "./breadcrumb.tsx";

describe("Breadcrumb on the server", () => {
  it("renders a Breadcrumb nav landmark, ordered list, links, hidden separators and current page", async () => {
    const html = await renderToString(() => (
      <Breadcrumb.Root class="lu-breadcrumb">
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="/">Home</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Link href="/docs">Docs</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    ));

    expect(attrs(html, "nav")).toEqual({
      class: "lu-breadcrumb",
      "aria-label": "Breadcrumb",
    });
    expect(attrs(html, "ol")).toEqual({});
    expect(attrs(html, "a", (a) => a.href === "/")).toEqual({ "data-link": "", href: "/" });
    expect(attrs(html, "a", (a) => a.href === "/docs")).toEqual({ "data-link": "", href: "/docs" });
    expect(attrs(html, "li", (a) => a.role === "presentation")).toEqual({
      role: "presentation",
      "aria-hidden": "true",
    });
    expect(attrs(html, "span")).toEqual({ "aria-current": "page" });
    // Empty separators stay `:empty` so default.css paints the chevron mask.
    expect(html).toContain('<li role="presentation" aria-hidden="true"></li>');
  });

  it("supports custom aria-label, aria-labelledby, custom separators and ellipsis", async () => {
    const labelled = await renderToString(() => (
      <Breadcrumb.Root aria-labelledby="trail-heading">
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="/">Home</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>/</Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.Ellipsis />
          </Breadcrumb.Item>
          <Breadcrumb.Separator>/</Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.Page aria-current="location">Settings</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    ));

    expect(attrs(labelled, "nav")).toEqual({ "aria-labelledby": "trail-heading" });
    expect(labelled).toContain('<li role="presentation" aria-hidden="true">/</li>');
    expect(attrs(labelled, "span", (a) => a.role === "presentation")).toEqual({
      role: "presentation",
      "aria-hidden": "true",
      "data-ellipsis": "",
    });
    expect(labelled).toContain(
      '<span role="presentation" aria-hidden="true" data-ellipsis=""></span>',
    );
    expect(attrs(labelled, "span", (a) => a["aria-current"] === "location")).toEqual({
      "aria-current": "location",
    });

    const renamed = await renderToString(() => (
      <Breadcrumb.Root aria-label="Migas de pan">
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <Breadcrumb.Page>Inicio</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
    ));
    expect(attrs(renamed, "nav")).toEqual({ "aria-label": "Migas de pan" });
  });
});
