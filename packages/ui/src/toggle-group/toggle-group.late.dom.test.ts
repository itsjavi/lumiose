// @vitest-environment happy-dom
// `<lu-toggle-group>` whose script runs after the page took focus: a Tab into the group, or
// `autofocus`, before the deferred script defined the element (as Base UI 1.10's #6360 for
// Toolbar). The script is imported in the test, after the markup, so this file has an element of
// its own.
import { expect, it } from "vitest";

it("leaves the tab stop on an item that had focus before the script ran", async () => {
  document.body.innerHTML = `<lu-toggle-group role="group"><button id="a" aria-pressed="true" value="a">A</button><button id="b" aria-pressed="false" value="b">B</button></lu-toggle-group>`;
  document.getElementById("b")!.focus();
  await import("./toggle-group.script.ts");
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(["a", "b"].map((id) => document.getElementById(id)!.tabIndex)).toEqual([-1, 0]);
});
