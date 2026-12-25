// @vitest-environment happy-dom
// `<lu-menubar>` whose script runs after the page took focus: a Tab into the bar, or `autofocus`,
// before the deferred script defined the element (Base UI 1.10, #6360). The script is imported
// in the test, after the markup, so this file has an element of its own.
import { expect, it } from "vitest";

it("leaves the tab stop on an item that had focus before the script ran", async () => {
  document.body.innerHTML = `<lu-menubar role="menubar">
    <lu-menu role="none"><button id="file" role="menuitem">File</button></lu-menu>
    <lu-menu role="none"><button id="edit" role="menuitem">Edit</button></lu-menu>
  </lu-menubar>`;
  document.getElementById("edit")!.focus();
  await import("./menubar.script.ts");
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(["file", "edit"].map((id) => document.getElementById(id)!.tabIndex)).toEqual([-1, 0]);
});
