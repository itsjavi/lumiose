// Server HTML of Steps (TASK-650): semantic `<ol role="list">` (never `role="tablist"`),
// auto-derived `count` and step `index` in render order, `data-state` and boolean state attributes
// mirrored across parts, `aria-current="step"`, visually-hidden localized Completed status,
// `linear` mode disabling future triggers/links, nested vs sibling `Steps.Content`,
// `Steps.CompletedContent`, `Steps.Indicator` empty vs custom children, `Steps.PrevTrigger` /
// `Steps.NextTrigger` disabled & localized `aria-label`, and outside-Root/Item errors.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { Steps } from "./steps.tsx";

describe("Steps on the server", () => {
  it("puts the current marker and completion text on the item only for progress-only steps", async () => {
    const html = await renderToString(() => (
      <Steps.Root defaultStep={1} lang="es">
        <Steps.List>
          <Steps.Item>
            <Steps.Title>Inicio</Steps.Title>
          </Steps.Item>
          <Steps.Item>
            <Steps.Title>Pago</Steps.Title>
          </Steps.Item>
          <Steps.Item>
            <Steps.Title>Fin</Steps.Title>
          </Steps.Item>
        </Steps.List>
      </Steps.Root>
    ));
    expect(attrs(html, "li", (a) => "data-current" in a)["aria-current"]).toBe("step");
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html.match(/<span data-sr-status="">, Completado<\/span>/g)).toHaveLength(1);
  });

  it("renders semantic ordered list, auto-derived indices, states, aria-current, and panels", async () => {
    const html = await renderToString(() => (
      <Steps.Root defaultStep={1} class="lu-steps">
        <Steps.List aria-label="Checkout">
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Cart</Steps.Title>
              <Steps.Description>Verify items</Steps.Description>
            </Steps.Trigger>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Shipping</Steps.Title>
            </Steps.Trigger>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Indicator />
              <Steps.Title>Payment</Steps.Title>
            </Steps.Trigger>
          </Steps.Item>
        </Steps.List>
        <Steps.Content>Cart body</Steps.Content>
        <Steps.Content>Shipping body</Steps.Content>
        <Steps.Content>Payment body</Steps.Content>
        <Steps.CompletedContent>Order placed</Steps.CompletedContent>
        <Steps.PrevTrigger />
        <Steps.NextTrigger />
      </Steps.Root>
    ));

    const root = attrs(html, "lu-steps");
    const list = attrs(html, "ol");
    expect(root).toMatchObject({
      class: "lu-steps",
      step: "1",
      orientation: "horizontal",
      "data-orientation": "horizontal",
    });
    expect(list).toMatchObject({
      role: "list",
      "data-list": "",
      "data-orientation": "horizontal",
    });
    expect(html).not.toContain('role="tablist"');
    expect(html).not.toContain('role="tab"');

    const item0 = attrs(html, "li", (a) => a["data-index"] === "0");
    const item1 = attrs(html, "li", (a) => a["data-index"] === "1");
    const item2 = attrs(html, "li", (a) => a["data-index"] === "2");
    expect(item0).toMatchObject({ "data-state": "complete", "data-complete": "" });
    expect(item1).toMatchObject({ "data-state": "current", "data-current": "" });
    expect(item2).toMatchObject({ "data-state": "incomplete", "data-incomplete": "" });

    const trigger0 = attrs(html, "button", (a) => "data-trigger" in a && "data-complete" in a);
    const trigger1 = attrs(html, "button", (a) => "data-trigger" in a && "data-current" in a);
    const trigger2 = attrs(html, "button", (a) => "data-trigger" in a && "data-incomplete" in a);
    expect(trigger0).not.toHaveProperty("aria-current");
    expect(trigger1).toMatchObject({ "aria-current": "step" });
    expect(trigger2).not.toHaveProperty("aria-current");
    expect(trigger2).not.toHaveProperty("disabled");

    // Completed step carries visually-hidden localized "Completed" status text.
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html.match(/<span data-sr-status="">, Completed<\/span>/g)).toHaveLength(1);

    // Empty indicators carry 1-based data-step and stay truly empty so :empty::before works.
    expect(html).toMatch(/<span[^>]*data-indicator[^>]*data-step="1"[^>]*><\/span>/);
    expect(html).toMatch(/<span[^>]*data-indicator[^>]*data-step="2"[^>]*><\/span>/);
    expect(html).toMatch(/<span[^>]*data-indicator[^>]*data-step="3"[^>]*><\/span>/);

    // Only active Content (index 1) is visible; others and CompletedContent are hidden.
    expect(attrs(html, "div", (a) => a["data-index"] === "0")).toHaveProperty("hidden");
    expect(attrs(html, "div", (a) => a["data-index"] === "1")).not.toHaveProperty("hidden");
    expect(attrs(html, "div", (a) => a["data-index"] === "2")).toHaveProperty("hidden");
    expect(attrs(html, "div", (a) => "data-completed-content" in a)).toHaveProperty("hidden");

    // Empty PrevTrigger / NextTrigger get localized aria-labels and enabled at step 1 of 3.
    const prev = attrs(html, "button", (a) => "data-prev" in a);
    const next = attrs(html, "button", (a) => "data-next" in a);
    expect(prev).toMatchObject({ type: "button", "aria-label": "Previous" });
    expect(prev).not.toHaveProperty("disabled");
    expect(next).toMatchObject({ type: "button", "aria-label": "Next" });
    expect(next).not.toHaveProperty("disabled");
  });

  it("shows CompletedContent and disables NextTrigger when step === count", async () => {
    const html = await renderToString(() => (
      <Steps.Root defaultStep={2}>
        <Steps.List>
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Title>One</Steps.Title>
            </Steps.Trigger>
          </Steps.Item>
          <Steps.Item>
            <Steps.Trigger>
              <Steps.Title>Two</Steps.Title>
            </Steps.Trigger>
          </Steps.Item>
        </Steps.List>
        <Steps.Content>Body 1</Steps.Content>
        <Steps.Content>Body 2</Steps.Content>
        <Steps.CompletedContent>Finished</Steps.CompletedContent>
        <Steps.NextTrigger>Finish</Steps.NextTrigger>
      </Steps.Root>
    ));

    expect(attrs(html, "div", (a) => a["data-index"] === "0")).toHaveProperty("hidden");
    expect(attrs(html, "div", (a) => a["data-index"] === "1")).toHaveProperty("hidden");
    expect(attrs(html, "div", (a) => "data-completed-content" in a)).not.toHaveProperty("hidden");
    const next = attrs(html, "button", (a) => "data-next" in a);
    expect(next).toHaveProperty("aria-disabled", "true");
    expect(next).not.toHaveProperty("disabled");
    // Text children keep visible accessible name (no redundant aria-label).
    expect(next).not.toHaveProperty("aria-label");
  });

  it("enforces linear mode, supports Steps.Link, custom Indicator children, nested Content, and localization", async () => {
    const html = await renderToString(() => (
      <Steps.Root defaultStep={1} linear orientation="vertical" lang="es">
        <Steps.List>
          <Steps.Item>
            <Steps.Link href="/step-1">
              <Steps.Indicator>A</Steps.Indicator>
              <Steps.Title>Paso 1</Steps.Title>
            </Steps.Link>
            <Steps.Separator />
            <Steps.Content>Contenido 1</Steps.Content>
          </Steps.Item>
          <Steps.Item>
            <Steps.Link href="/step-2">
              <Steps.Indicator />
              <Steps.Title>Paso 2</Steps.Title>
            </Steps.Link>
            <Steps.Separator />
            <Steps.Content>Contenido 2</Steps.Content>
          </Steps.Item>
          <Steps.Item>
            <Steps.Link href="/step-3">
              <Steps.Indicator />
              <Steps.Title>Paso 3</Steps.Title>
            </Steps.Link>
            <Steps.Content>Contenido 3</Steps.Content>
          </Steps.Item>
        </Steps.List>
        <Steps.PrevTrigger />
        <Steps.NextTrigger />
      </Steps.Root>
    ));

    const root = attrs(html, "lu-steps");
    expect(root).toMatchObject({
      linear: "",
      "data-linear": "",
      orientation: "vertical",
      "data-orientation": "vertical",
      lang: "es",
    });

    // Step 0 complete link stays active with localized Spanish "Completado" SR status + custom "A" preserved.
    const link0 = attrs(html, "a", (a) => "data-complete" in a);
    expect(link0).toMatchObject({ href: "/step-1", "data-link": "" });
    expect(html).toContain(">A</span>");
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html.match(/<span data-sr-status="">, Completado<\/span>/g)).toHaveLength(1);

    // Step 1 current link has aria-current="step" and href.
    const link1 = attrs(html, "a", (a) => "data-current" in a);
    expect(link1).toMatchObject({ href: "/step-2", "aria-current": "step" });

    // Step 2 incomplete link is blocked in linear mode: no href, role="link", aria-disabled="true".
    const link2 = attrs(html, "a", (a) => "data-incomplete" in a);
    expect(link2).not.toHaveProperty("href");
    expect(link2).toMatchObject({
      role: "link",
      "aria-disabled": "true",
      "data-href": "/step-3",
    });

    // Nested Steps.Content inherits its enclosing Steps.Item index.
    expect(attrs(html, "div", (a) => a["data-index"] === "0")).toHaveProperty("hidden");
    expect(attrs(html, "div", (a) => a["data-index"] === "1")).not.toHaveProperty("hidden");
    expect(attrs(html, "div", (a) => a["data-index"] === "2")).toHaveProperty("hidden");

    // Localized Spanish Prev/Next labels.
    expect(attrs(html, "button", (a) => "data-prev" in a)["aria-label"]).toBe("Anterior");
    expect(attrs(html, "button", (a) => "data-next" in a)["aria-label"]).toBe("Siguiente");
  });

  it("disables PrevTrigger at step 0 and throws clear errors for parts outside Root or Item", async () => {
    const html = await renderToString(() => (
      <Steps.Root defaultStep={0}>
        <Steps.List>
          <Steps.Item>
            <Steps.Title>Start</Steps.Title>
          </Steps.Item>
        </Steps.List>
        <Steps.PrevTrigger />
      </Steps.Root>
    ));
    expect(attrs(html, "button", (a) => "data-prev" in a)).toHaveProperty("aria-disabled", "true");

    const outsideRoot: [string, () => JSX.Element][] = [
      ["List", () => <Steps.List />],
      ["Item", () => <Steps.Item />],
      ["Title", () => <Steps.Title>One</Steps.Title>],
      ["Description", () => <Steps.Description>Sub</Steps.Description>],
      ["Content", () => <Steps.Content>Body</Steps.Content>],
      ["CompletedContent", () => <Steps.CompletedContent>Done</Steps.CompletedContent>],
      ["PrevTrigger", () => <Steps.PrevTrigger />],
      ["NextTrigger", () => <Steps.NextTrigger />],
    ];
    for (const [name, render] of outsideRoot) {
      const err = await renderToString(render).catch((caught: Error) => caught);
      expect((err as Error).message).toMatch(
        new RegExp(`^Steps\\.${name} must be inside <Steps\\.Root>\\.`),
      );
    }

    const outsideItem: [string, () => JSX.Element][] = [
      [
        "Trigger",
        () => (
          <Steps.Root>
            <Steps.Trigger>Go</Steps.Trigger>
          </Steps.Root>
        ),
      ],
      [
        "Link",
        () => (
          <Steps.Root>
            <Steps.Link href="#">Go</Steps.Link>
          </Steps.Root>
        ),
      ],
      [
        "Indicator",
        () => (
          <Steps.Root>
            <Steps.Indicator />
          </Steps.Root>
        ),
      ],
      [
        "Separator",
        () => (
          <Steps.Root>
            <Steps.Separator />
          </Steps.Root>
        ),
      ],
    ];
    for (const [name, render] of outsideItem) {
      const err = await renderToString(render).catch((caught: Error) => caught);
      expect((err as Error).message).toMatch(
        new RegExp(`^Steps\\.${name} must be inside <Steps\\.Item>\\.`),
      );
    }
  });
});
