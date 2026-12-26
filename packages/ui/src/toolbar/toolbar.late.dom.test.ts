// @vitest-environment happy-dom
// `<lu-toolbar>` whose script runs after the page took focus: a Tab into the toolbar, or
// `autofocus`, before the deferred script defined the element (Base UI 1.10, #6360). The script
// is imported in the test, after the markup, so this file has an element of its own.
import { expect, it } from "vitest";

it("leaves the tab stop on an item that had focus before the script ran", async () => {
  document.body.innerHTML = `<lu-toolbar role="toolbar"><button id="a">A</button><button id="b">B</button><button id="c">C</button></lu-toolbar>`;
  document.getElementById("b")!.focus();
  await import("./toolbar.script.ts");
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(["a", "b", "c"].map((id) => document.getElementById(id)!.tabIndex)).toEqual([-1, 0, -1]);
});
