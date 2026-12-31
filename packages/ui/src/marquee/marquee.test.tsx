// Server HTML of Marquee (TASK-649): default horizontal strip, logical side/orientation/reverse
// attributes, spacing/loopCount CSS vars, defaultPaused state & Toggle accessible name without
// aria-pressed, localized labels, custom labels/children, Edge aria-hidden, and outside-Root
// errors. TASK-662: the focus-revealed Pause/Play button and the pause-on-click attribute.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { Marquee } from "./marquee.tsx";

describe("Marquee on the server", () => {
  it("renders horizontal strip with edges, items, and localized Pause toggle (without aria-pressed)", async () => {
    const html = await renderToString(() => (
      <Marquee.Root speed={40} spacing="1.5rem" autoFill class="lu-marquee">
        <Marquee.Edge side="start" />
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>Acme</Marquee.Item>
            <Marquee.Item>Globex</Marquee.Item>
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Edge side="end" />
        <Marquee.Toggle />
      </Marquee.Root>
    ));

    const root = attrs(html, "lu-marquee");
    const viewport = attrs(html, "div", (a) => "data-viewport" in a);
    const content = attrs(html, "div", (a) => "data-content" in a);
    const startEdge = attrs(html, "div", (a) => "data-edge" in a && a["data-side"] === "start");
    const endEdge = attrs(html, "div", (a) => "data-edge" in a && a["data-side"] === "end");
    const toggle = attrs(html, "button", (a) => "data-toggle" in a);

    expect(root).toMatchObject({
      class: "lu-marquee",
      speed: "40",
      spacing: "1.5rem",
      "auto-fill": "",
      "data-orientation": "horizontal",
      "data-side": "start",
    });
    expect(root.style).toContain("--lu-marquee-spacing:1.5rem");
    expect(root).not.toHaveProperty("data-paused");
    expect(root).not.toHaveProperty("data-user-paused");
    expect(viewport).toMatchObject({ "data-viewport": "" });
    expect(content).toMatchObject({ "data-content": "" });
    expect(startEdge).toMatchObject({
      "data-edge": "",
      "data-side": "start",
      "aria-hidden": "true",
    });
    expect(endEdge).toMatchObject({ "data-edge": "", "data-side": "end", "aria-hidden": "true" });
    expect(toggle).toMatchObject({
      type: "button",
      "data-toggle": "",
      "aria-label": "Pause",
    });
    expect(toggle).not.toHaveProperty("aria-pressed");
    // No clones are rendered in SSR HTML (single-copy no-JS fallback).
    expect(html).not.toContain("data-clone");
  });

  it("renders vertical orientation, reverse, defaultPaused, finite loopCount, and localized labels", async () => {
    const html = await renderToString(() => (
      <Marquee.Root
        side="top"
        reverse
        defaultPaused
        pauseOnInteraction={false}
        loopCount={3}
        lang="es"
      >
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>Aviso 1</Marquee.Item>
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Toggle />
      </Marquee.Root>
    ));

    const root = attrs(html, "lu-marquee");
    const toggle = attrs(html, "button", (a) => "data-toggle" in a);

    expect(root).toMatchObject({
      side: "top",
      reverse: "",
      paused: "",
      "pause-on-interaction": "false",
      "loop-count": "3",
      lang: "es",
      "data-orientation": "vertical",
      "data-side": "top",
      "data-reverse": "",
      "data-paused": "",
      "data-user-paused": "",
    });
    expect(root.style).toContain("--lu-marquee-loops:3");
    expect(toggle).toMatchObject({
      "aria-label": "Reproducir",
    });
    expect(toggle).not.toHaveProperty("aria-pressed");
  });

  it("respects custom pauseLabel/playLabel, custom aria-label, and custom Toggle children", async () => {
    const customLabels = await renderToString(() => (
      <Marquee.Root defaultPaused>
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>One</Marquee.Item>
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Toggle pauseLabel="Hold ticker" playLabel="Resume ticker" />
      </Marquee.Root>
    ));
    expect(attrs(customLabels, "button", (a) => "data-toggle" in a)).toMatchObject({
      "aria-label": "Resume ticker",
      "data-pause-label": "Hold ticker",
      "data-play-label": "Resume ticker",
    });

    const withText = await renderToString(() => (
      <Marquee.Root>
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>One</Marquee.Item>
          </Marquee.Content>
        </Marquee.Viewport>
        <Marquee.Toggle>Pause marquee</Marquee.Toggle>
      </Marquee.Root>
    ));
    const textBtn = attrs(withText, "button", (a) => "data-toggle" in a);
    expect(textBtn).not.toHaveProperty("aria-label");
    expect(withText).toContain(">Pause marquee</button>");
  });

  it("renders a focus-revealed Pause/Play button first unless pauseOnClick is false", async () => {
    const html = await renderToString(() => (
      <Marquee.Root>
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>One</Marquee.Item>
          </Marquee.Content>
        </Marquee.Viewport>
      </Marquee.Root>
    ));
    const root = attrs(html, "lu-marquee");
    expect(root).not.toHaveProperty("pause-on-click");
    expect(html).toMatch(/<lu-marquee[^>]*><button[^>]*data-focus-toggle/);
    const button = attrs(html, "button", (a) => "data-focus-toggle" in a);
    expect(button).toMatchObject({ type: "button", "aria-label": "Pause" });
    expect(button).not.toHaveProperty("aria-pressed");
    expect(button).not.toHaveProperty("data-toggle");

    const localized = await renderToString(() => (
      <Marquee.Root lang="es" defaultPaused>
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>Uno</Marquee.Item>
          </Marquee.Content>
        </Marquee.Viewport>
      </Marquee.Root>
    ));
    expect(attrs(localized, "button", (a) => "data-focus-toggle" in a)).toMatchObject({
      "aria-label": "Reproducir",
    });

    const off = await renderToString(() => (
      <Marquee.Root pauseOnClick={false}>
        <Marquee.Viewport>
          <Marquee.Content>
            <Marquee.Item>One</Marquee.Item>
          </Marquee.Content>
        </Marquee.Viewport>
      </Marquee.Root>
    ));
    expect(attrs(off, "lu-marquee")).toMatchObject({ "pause-on-click": "false" });
    expect(off).not.toContain("data-focus-toggle");
  });

  it("throws when parts are rendered outside <Marquee.Root>", async () => {
    await expect(renderToString(() => <Marquee.Viewport />)).rejects.toThrow("<Marquee.Root>");
    await expect(renderToString(() => <Marquee.Content />)).rejects.toThrow("<Marquee.Root>");
    await expect(renderToString(() => <Marquee.Item />)).rejects.toThrow("<Marquee.Root>");
    await expect(renderToString(() => <Marquee.Edge side="start" />)).rejects.toThrow(
      "<Marquee.Root>",
    );
    await expect(renderToString(() => <Marquee.Toggle />)).rejects.toThrow("<Marquee.Root>");
  });
});
