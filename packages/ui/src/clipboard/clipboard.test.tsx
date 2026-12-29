// Server HTML of Clipboard (TASK-644): readonly selectable input, label wiring, localized
// icon-only trigger aria-label, target Invoker Commands (`command="--copy"` + `commandfor`),
// Indicator slots, Value rendering, explicit Status live region, and outside-Root errors.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { Clipboard } from "./clipboard.tsx";

describe("Clipboard on the server", () => {
  it("renders a readonly selectable input, wired label, and localized icon-only trigger", async () => {
    const html = await renderToString(() => (
      <Clipboard.Root defaultValue="pnpm add @lumiose/ui" class="lu-clipboard">
        <Clipboard.Label>Install command</Clipboard.Label>
        <Clipboard.Control>
          <Clipboard.Input />
          <Clipboard.Trigger />
        </Clipboard.Control>
      </Clipboard.Root>
    ));
    const root = attrs(html, "lu-clipboard");
    const label = attrs(html, "label");
    const input = attrs(html, "input");
    const button = attrs(html, "button");

    expect(root).toMatchObject({
      class: "lu-clipboard",
      value: "pnpm add @lumiose/ui",
    });
    expect(root).not.toHaveProperty("data-copied");
    expect(root).not.toHaveProperty("data-failed");
    expect(label).toMatchObject({
      for: `${root.id}-input`,
      "data-label": "",
    });
    expect(input).toMatchObject({
      type: "text",
      readonly: "",
      id: `${root.id}-input`,
      value: "pnpm add @lumiose/ui",
      "data-input": "",
    });
    expect(button).toMatchObject({
      type: "button",
      "data-trigger": "",
      "aria-label": "Copy",
    });
    expect(button).not.toHaveProperty("command");
    expect(button).not.toHaveProperty("commandfor");
  });

  it("sets Invoker Commands command='--copy' and commandfor when target is provided", async () => {
    const html = await renderToString(() => (
      <Clipboard.Root target="code-snippet" lang="es" timeout={3000}>
        <Clipboard.Trigger />
      </Clipboard.Root>
    ));
    const root = attrs(html, "lu-clipboard");
    const button = attrs(html, "button");

    expect(root).toMatchObject({
      target: "code-snippet",
      lang: "es",
      timeout: "3000",
    });
    expect(root).not.toHaveProperty("value");
    expect(button).toMatchObject({
      type: "button",
      command: "--copy",
      commandfor: "code-snippet",
      "aria-label": "Copiar",
    });
  });

  it("supports custom id, Clipboard.Value, Clipboard.Indicator slots, and Clipboard.Status", async () => {
    const html = await renderToString(() => (
      <Clipboard.Root id="token-copy" defaultValue="tok_12345">
        <Clipboard.Label>API token</Clipboard.Label>
        <Clipboard.Control>
          <Clipboard.Value>{(val) => `Token: ${val}`}</Clipboard.Value>
          <Clipboard.Trigger>
            <Clipboard.Indicator copied="Copied" failed="Failed">
              Copy
            </Clipboard.Indicator>
          </Clipboard.Trigger>
        </Clipboard.Control>
        <Clipboard.Status />
      </Clipboard.Root>
    ));

    expect(attrs(html, "label").for).toBe("token-copy");
    expect(html).toContain("Token: tok_12345");
    const button = attrs(html, "button");
    expect(button).not.toHaveProperty("aria-label");
    expect(attrs(html, "span", (a) => "data-indicator-idle" in a)).toMatchObject({
      "data-indicator-idle": "",
    });
    expect(attrs(html, "span", (a) => "data-indicator-copied" in a)).toMatchObject({
      "data-indicator-copied": "",
      "aria-hidden": "true",
    });
    expect(attrs(html, "span", (a) => "data-indicator-failed" in a)).toMatchObject({
      "data-indicator-failed": "",
      "aria-hidden": "true",
    });
    expect(html).toContain(">Copy</span>");
    expect(html).toContain(">Copied</span>");
    expect(html).toContain(">Failed</span>");
    expect(attrs(html, "span", (a) => a.role === "status")).toMatchObject({
      role: "status",
      "data-status": "",
      "data-auto-status": "",
    });
  });

  it("renders an empty :empty indicator slot when no indicator content props are given", async () => {
    const html = await renderToString(() => (
      <Clipboard.Root defaultValue="hello">
        <Clipboard.Trigger aria-label="Copy greeting">
          <Clipboard.Indicator />
        </Clipboard.Trigger>
      </Clipboard.Root>
    ));
    expect(attrs(html, "button")).toMatchObject({
      "aria-label": "Copy greeting",
      "data-custom-label": "",
    });
    expect(attrs(html, "span", (a) => "data-indicator" in a)).toMatchObject({
      "data-indicator": "",
      "aria-hidden": "true",
    });
    expect(html).toMatch(/<span[^>]*data-indicator[^>]*><\/span>/);
  });

  it("throws clear errors when parts are rendered outside Clipboard.Root", async () => {
    const parts: [string, () => JSX.Element][] = [
      ["Label", () => <Clipboard.Label>Label</Clipboard.Label>],
      ["Control", () => <Clipboard.Control />],
      ["Input", () => <Clipboard.Input />],
      ["Value", () => <Clipboard.Value />],
      ["Trigger", () => <Clipboard.Trigger />],
      ["Indicator", () => <Clipboard.Indicator />],
      ["Status", () => <Clipboard.Status />],
    ];
    for (const [name, render] of parts) {
      const error = await renderToString(render).catch((caught: Error) => caught);
      expect((error as Error).message).toMatch(
        new RegExp(`^Clipboard\\.${name} must be inside <Clipboard\\.Root>\\.`),
      );
    }
  });
});
