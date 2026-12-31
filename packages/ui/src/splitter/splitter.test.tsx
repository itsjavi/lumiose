// Server HTML of Splitter (TASK-637): panels sized via `--lu-splitter-size`, separator ARIA
// attributes (perpendicular `aria-orientation`, `aria-controls`, value bounds), collapsed state
// with `inert`, and `CollapseTrigger` invoker command wiring without JavaScript.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { Splitter } from "./splitter.tsx";

const panels = (html: string) =>
  [...html.matchAll(/<div\b([^>]*data-panel[^>]*)>/g)].map((m) => attrs(`<div${m[1]}>`, "div"));

describe("Splitter on the server", () => {
  it("renders horizontal panels, separator ARIA, and CollapseTrigger", async () => {
    const html = await renderToString(() => (
      <Splitter.Root defaultSizes={[30, 70]} step={4} largeStep={12} class="lu-splitter">
        <Splitter.Panel id="nav" minSize={15} maxSize={50} collapsible>
          Nav
        </Splitter.Panel>
        <Splitter.ResizeTrigger aria-label="Resize navigation" />
        <Splitter.Panel id="main" minSize={30}>
          <Splitter.CollapseTrigger panel="nav" aria-label="Toggle navigation" />
          Main
        </Splitter.Panel>
      </Splitter.Root>
    ));

    const root = attrs(html, "lu-splitter");
    expect(root).toMatchObject({
      "data-orientation": "horizontal",
      step: "4",
      "large-step": "12",
      class: "lu-splitter",
    });

    const [nav, main] = panels(html);
    expect(nav).toMatchObject({
      id: "nav",
      "data-min-size": "15",
      "data-max-size": "50",
      "data-collapsible": "true",
      "data-default-size": "30",
      style: "--lu-splitter-size:30",
    });
    expect(main).toMatchObject({
      id: "main",
      "data-min-size": "30",
      "data-default-size": "70",
      style: "--lu-splitter-size:70",
    });

    const handle = attrs(html, "div", (a) => a.role === "separator");
    expect(handle).toEqual({
      role: "separator",
      tabindex: "0",
      "aria-orientation": "vertical",
      "aria-controls": "nav",
      "aria-valuenow": "30",
      "aria-valuemin": "0",
      "aria-valuemax": "50",
      "aria-label": "Resize navigation",
    });

    const toggle = attrs(html, "button");
    expect(toggle).toEqual({
      type: "button",
      command: "--toggle-panel",
      commandfor: "nav",
      "aria-controls": "nav",
      "aria-expanded": "true",
      "aria-label": "Toggle navigation",
    });
  });

  it("renders vertical orientation and collapsed panel state with inert", async () => {
    const html = await renderToString(() => (
      <Splitter.Root orientation="vertical" defaultSizes={[40, 60]}>
        <Splitter.Panel id="top" collapsible defaultCollapsed>
          Top
        </Splitter.Panel>
        <Splitter.ResizeTrigger />
        <Splitter.Panel id="bottom">
          <Splitter.CollapseTrigger panel="top" />
          Bottom
        </Splitter.Panel>
      </Splitter.Root>
    ));

    expect(attrs(html, "lu-splitter")["data-orientation"]).toBe("vertical");
    const [top] = panels(html);
    expect(top).toMatchObject({
      id: "top",
      "data-collapsed": "",
      inert: "",
      style: "--lu-splitter-size:0",
    });
    expect(attrs(html, "div", (a) => a.role === "separator")).toMatchObject({
      "aria-orientation": "horizontal",
      "aria-label": "Resize panel 1",
      "aria-valuenow": "0",
      "aria-valuemin": "0",
      "aria-valuemax": "100",
    });
    expect(attrs(html, "button")).toMatchObject({
      command: "--toggle-panel",
      commandfor: "top",
      "aria-expanded": "false",
      "aria-label": "Toggle panel",
      "data-collapsed": "",
    });
  });

  it("names handles for the preceding panel, in the handle or root language", async () => {
    const html = await renderToString(() => (
      <Splitter.Root lang="es-ES">
        <Splitter.Panel role="group" aria-label="Archivos" />
        <Splitter.ResizeTrigger />
        <Splitter.Panel role="group" aria-labelledby="main title" />
        <Splitter.ResizeTrigger id="grip" lang="ko" />
        <Splitter.Panel />
        <Splitter.ResizeTrigger lang="unknown" />
        <Splitter.Panel role="group" aria-labelledby="title" />
        <Splitter.ResizeTrigger aria-label="Custom" />
        <Splitter.Panel role="group" aria-label="Logs" />
        <Splitter.ResizeTrigger aria-labelledby="own" />
        <Splitter.Panel />
      </Splitter.Root>
    ));
    const handles = [...html.matchAll(/<div\b[^>]*role="separator"[^>]*>/g)].map(([tag]) =>
      attrs(tag, "div"),
    );
    expect(handles[0]).toMatchObject({ "aria-label": "Cambiar tamaño de Archivos" });
    expect(handles[1]).toMatchObject({
      id: "grip",
      "aria-label": "크기 조절",
      "aria-labelledby": "main title grip",
    });
    expect(handles[2]).toMatchObject({ "aria-label": "Resize panel 3" });
    expect(handles[3]).toMatchObject({ "aria-label": "Custom" });
    expect(handles[3]).not.toHaveProperty("aria-labelledby");
    expect(handles[4]).toMatchObject({ "aria-labelledby": "own" });
    expect(handles[4]).not.toHaveProperty("aria-label");
  });

  it("keeps non-zero collapsedSize visible (not inert)", async () => {
    const html = await renderToString(() => (
      <Splitter.Root defaultSizes={[25, 75]}>
        <Splitter.Panel id="rail" minSize={15} collapsible collapsedSize={5} defaultCollapsed>
          Rail
        </Splitter.Panel>
        <Splitter.ResizeTrigger />
        <Splitter.Panel id="body">Body</Splitter.Panel>
      </Splitter.Root>
    ));
    const [rail] = panels(html);
    expect(rail).toMatchObject({
      "data-collapsed": "",
      "data-collapsed-size": "5",
      style: "--lu-splitter-size:5",
    });
    expect(rail).not.toHaveProperty("inert");
  });

  it("omits tabindex and marks aria-disabled when disabled", async () => {
    const html = await renderToString(() => (
      <Splitter.Root disabled>
        <Splitter.Panel id="a">A</Splitter.Panel>
        <Splitter.ResizeTrigger />
        <Splitter.Panel id="b">B</Splitter.Panel>
      </Splitter.Root>
    ));
    expect(attrs(html, "lu-splitter")).toHaveProperty("disabled");
    const handle = attrs(html, "div", (a) => a.role === "separator");
    expect(handle).toMatchObject({ "aria-disabled": "true" });
    expect(handle).not.toHaveProperty("tabindex");
  });

  it("supports a standalone CollapseTrigger outside Splitter.Root", async () => {
    const html = await renderToString(() => (
      <div>
        <Splitter.CollapseTrigger panel="ext-sidebar">Toggle</Splitter.CollapseTrigger>
      </div>
    ));
    expect(attrs(html, "button")).toEqual({
      type: "button",
      command: "--toggle-panel",
      commandfor: "ext-sidebar",
      "aria-controls": "ext-sidebar",
      "aria-expanded": "true",
    });
  });
});
