// The copy-in themed components of themed/ (TASK-663, decision-106) on the server: each theme class
// lands on the part the theme styles, before the author's class; `variant` renders `data-variant`,
// and nothing when it is omitted; Card renders its parts' elements, its header and footer without
// landmarks. themed.types.test.tsx checks the types.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Badge } from "../themed/badge.tsx";
import { Button } from "../themed/button.tsx";
import { Card } from "../themed/card.tsx";
import { attrs } from "./test/html.ts";

describe("themed Button", () => {
  it("is a lu-button with the author's class after the theme's, and data-variant from variant", async () => {
    const html = await renderToString(() => (
      <>
        <Button>Cancel</Button>
        <Button variant="primary" class="wide" type="submit">
          Save
        </Button>
        <Button variant="destructive" class={["a", { b: true }]} disabled>
          Delete
        </Button>
      </>
    ));
    const [plain, primary, destructive] = [...html.matchAll(/<button\b[^>]*>/g)].map((match) =>
      attrs(match[0], "button"),
    );
    expect(plain).toEqual({ type: "button", class: "lu-button" });
    expect(primary).toEqual({ type: "submit", class: "lu-button wide", "data-variant": "primary" });
    expect(destructive).toEqual({
      type: "button",
      class: "lu-button a b",
      "data-variant": "destructive",
      disabled: "",
    });
    expect(html).toContain(">Save</button>");
  });

  it("keeps the primitive's behaviour: focusableWhenDisabled", async () => {
    const html = await renderToString(() => (
      <Button variant="primary" disabled focusableWhenDisabled>
        Saving…
      </Button>
    ));
    expect(attrs(html, "button")).toMatchObject({
      class: "lu-button",
      "aria-disabled": "true",
      "data-variant": "primary",
    });
  });
});

describe("themed Badge", () => {
  it("is a span.lu-badge with data-variant from variant", async () => {
    const html = await renderToString(() => (
      <>
        <Badge>New</Badge>
        <Badge variant="outline" class="tag" title="Draft">
          Draft
        </Badge>
      </>
    ));
    expect(html).toContain('<span class="lu-badge">New</span>');
    expect(attrs(html, "span", (a) => a["title"] === "Draft")).toEqual({
      class: "lu-badge tag",
      title: "Draft",
      "data-variant": "outline",
    });
  });
});

describe("themed Card", () => {
  it("renders the elements the theme styles, with lu-card on the root only", async () => {
    const html = await renderToString(() => (
      <Card.Root class="wide" id="prod">
        <Card.Header>
          <Card.Title>Production</Card.Title>
          <Card.Description>Deployed 2 minutes ago</Card.Description>
        </Card.Header>
        <Card.Content>All health checks are passing.</Card.Content>
        <Card.Footer>
          <Button variant="primary">Promote</Button>
        </Card.Footer>
      </Card.Root>
    ));
    expect(html).toBe(
      '<div id="prod" class="lu-card wide">' +
        '<header role="none"><h3>Production</h3><p>Deployed 2 minutes ago</p></header>' +
        "<div>All health checks are passing.</div>" +
        '<footer role="none"><button type="button" class="lu-button" data-variant="primary">Promote</button></footer>' +
        "</div>",
    );
  });

  it("lets the author give the header or footer another role", async () => {
    const html = await renderToString(() => <Card.Footer role="group">Actions</Card.Footer>);
    expect(html).toBe('<footer role="group">Actions</footer>');
  });
});
