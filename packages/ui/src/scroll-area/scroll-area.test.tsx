// Server HTML of Scroll Area (TASK-384, TASK-638): a focusable viewport that scrolls natively,
// aria-hidden custom scrollbars with their orientation and thumbs, a corner hidden until both axes
// overflow, and stick-to-bottom with its JumpToBottom invoker button.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { ScrollArea } from "./scroll-area.tsx";

describe("ScrollArea on the server", () => {
  it("renders the viewport, the content, both scrollbars and the corner", async () => {
    const html = await renderToString(() => (
      <ScrollArea.Root overflowEdgeThreshold={8} class="area">
        <ScrollArea.Viewport aria-label="Notes" role="region">
          <ScrollArea.Content>Text</ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar>
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
        <ScrollArea.Scrollbar orientation="horizontal" keepMounted>
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
        <ScrollArea.Corner />
      </ScrollArea.Root>
    ));
    const root = attrs(html, "lu-scroll-area");
    expect(root).toMatchObject({
      class: "area",
      "overflow-edge-threshold": "8",
    });
    expect(root.id).toBeTruthy();
    expect(root).not.toHaveProperty("stick-to-bottom");
    expect(root).not.toHaveProperty("data-at-bottom");
    expect(attrs(html, "div")).toEqual({
      tabindex: "0",
      "aria-label": "Notes",
      role: "region",
      "data-viewport": "",
    });
    expect(attrs(html, "div", (a) => a["data-orientation"] === "vertical")).toEqual({
      "aria-hidden": "true",
      "data-scrollbar": "",
      "data-orientation": "vertical",
    });
    expect(attrs(html, "div", (a) => a["data-orientation"] === "horizontal")).toMatchObject({
      "data-keep-mounted": "",
    });
    expect(attrs(html, "div", (a) => "data-thumb" in a)).toEqual({ "data-thumb": "" });
    expect(attrs(html, "div", (a) => "data-corner" in a)).toEqual({
      "data-corner": "",
      hidden: "",
    });
  });

  it("renders stick-to-bottom attributes and wires JumpToBottom to the root id", async () => {
    const html = await renderToString(() => (
      <ScrollArea.Root id="chat-scroll" stickToBottom stickThreshold={40}>
        <ScrollArea.Viewport aria-label="Chat" role="region">
          <ScrollArea.Content>Hello</ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.JumpToBottom />
      </ScrollArea.Root>
    ));
    expect(attrs(html, "lu-scroll-area")).toEqual({
      id: "chat-scroll",
      "stick-to-bottom": "",
      "stick-threshold": "40",
      "data-at-bottom": "",
    });
    expect(attrs(html, "button")).toEqual({
      type: "button",
      "aria-label": "Jump to bottom",
      "data-jump-to-bottom": "",
      command: "--scroll-to-bottom",
      commandfor: "chat-scroll",
    });
  });

  it("lets JumpToBottom carry custom content without forcing aria-label", async () => {
    const html = await renderToString(() => (
      <ScrollArea.Root stickToBottom>
        <ScrollArea.Viewport>
          <ScrollArea.Content>Log</ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.JumpToBottom>Latest</ScrollArea.JumpToBottom>
      </ScrollArea.Root>
    ));
    const root = attrs(html, "lu-scroll-area");
    const button = attrs(html, "button");
    expect(button).toEqual({
      type: "button",
      "data-jump-to-bottom": "",
      command: "--scroll-to-bottom",
      commandfor: root.id,
    });
  });

  it("throws when JumpToBottom renders outside ScrollArea.Root", async () => {
    await expect(renderToString(() => <ScrollArea.JumpToBottom />)).rejects.toThrow(
      "ScrollArea.JumpToBottom must be inside <ScrollArea.Root>",
    );
  });
});
