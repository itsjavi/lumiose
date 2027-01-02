// Server HTML of Pagination (TASK-631): `<nav aria-label="Pagination">`, `<ul>`, server-first
// `<a href>` links with `aria-current="page"`, accessible disabled links (no `href`, `role="link"`,
// `aria-disabled="true"`), button mode when `href` is omitted, Previous/Next defaults and `rel`,
// and hidden Ellipsis.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { Pagination } from "./pagination.tsx";

describe("Pagination on the server", () => {
  it("renders a Pagination nav landmark, server-first links, active page, disabled prev and ellipsis", async () => {
    const html = await renderToString(() => (
      <Pagination.Root class="lu-pagination">
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous href="?page=0" disabled />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link href="?page=1" active>
              1
            </Pagination.Link>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link href="?page=2">2</Pagination.Link>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Ellipsis />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link href="?page=10">10</Pagination.Link>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next href="?page=2" />
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>
    ));

    expect(attrs(html, "nav")).toEqual({
      class: "lu-pagination",
      "aria-label": "Pagination",
    });
    expect(attrs(html, "ul")).toEqual({});

    // Disabled Previous link omits `href` so it cannot navigate without JS, and keeps `role="link"`.
    const prev = attrs(html, "a", (a) => a["data-action"] === "previous");
    expect(prev).toEqual({
      "data-page": "",
      role: "link",
      "aria-disabled": "true",
      "data-disabled": "",
      "data-action": "previous",
    });
    expect(prev).not.toHaveProperty("href");
    expect(prev).not.toHaveProperty("rel");
    expect(html).toContain(">Previous</a>");

    expect(attrs(html, "a", (a) => a.href === "?page=1")).toEqual({
      "data-page": "",
      href: "?page=1",
      "aria-current": "page",
      "data-active": "",
    });
    expect(attrs(html, "a", (a) => a.href === "?page=2" && !a["data-action"])).toEqual({
      "data-page": "",
      href: "?page=2",
    });
    expect(attrs(html, "a", (a) => a["data-action"] === "next")).toEqual({
      "data-page": "",
      href: "?page=2",
      rel: "next",
      "data-action": "next",
    });
    expect(html).toContain(">Next</a>");

    expect(attrs(html, "span")).toEqual({
      role: "presentation",
      "aria-hidden": "true",
    });
    expect(html).toContain('<span role="presentation" aria-hidden="true"></span>');
  });

  it("renders native buttons when href is omitted, and respects custom labels and aria-labelledby", async () => {
    const html = await renderToString(() => (
      <Pagination.Root aria-labelledby="pager-heading">
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous disabled>Back</Pagination.Previous>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link active>1</Pagination.Link>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next>Forward</Pagination.Next>
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>
    ));

    expect(attrs(html, "nav")).toEqual({ "aria-labelledby": "pager-heading" });
    expect(attrs(html, "button", (a) => a["data-action"] === "previous")).toEqual({
      "data-page": "",
      type: "button",
      disabled: "",
      "data-disabled": "",
      "data-action": "previous",
    });
    expect(attrs(html, "button", (a) => a["aria-current"] === "page")).toEqual({
      "data-page": "",
      type: "button",
      "aria-current": "page",
      "data-active": "",
    });
    expect(attrs(html, "button", (a) => a["data-action"] === "next")).toEqual({
      "data-page": "",
      type: "button",
      "data-action": "next",
    });
    expect(html).toContain(">Back</button>");
    expect(html).toContain(">Forward</button>");
  });
});
