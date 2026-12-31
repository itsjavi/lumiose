// @vitest-environment happy-dom
import { afterEach, expect, it, vi } from "vitest";
import "../accordion/accordion.script.ts";
import "../collapsible/collapsible.script.ts";
import "../steps/steps.script.ts";
import "../tabs/tabs.script.ts";
import { reveal } from "./reveal.ts";

afterEach(() => {
  document.body.innerHTML = "";
});

const details = (content: string) =>
  `<details><summary aria-controls="panel">More</summary><div id="panel">${content}</div></details>`;

const tabs = (content: string) => `<lu-tabs>
  <div role="tablist">
    <button role="tab" value="one" aria-controls="one" aria-selected="true">One</button>
    <button role="tab" value="two" aria-controls="two" aria-selected="false">Two</button>
  </div>
  <div role="tabpanel" id="one"></div>
  <div role="tabpanel" id="two" hidden>${content}</div>
</lu-tabs>`;

it.each(["accordion", "collapsible"])("opens the %s panel containing the control", (kind) => {
  const panel = details("<input required>");
  document.body.innerHTML = kind === "accordion" ? `<lu-accordion>${panel}</lu-accordion>` : panel;
  reveal(document.querySelector("input")!);
  expect(document.querySelector("details")!.open).toBe(true);
});

it("selects the enclosing tab once and leaves disabled tabs alone", async () => {
  document.body.innerHTML = tabs("<input required>");
  await Promise.resolve();
  const host = document.querySelector("lu-tabs")!;
  const second = document.querySelector('[value="two"]')!;
  const changed = vi.fn();
  host.addEventListener("valuechange", changed);
  second.setAttribute("aria-disabled", "true");
  reveal(document.querySelector("input")!);
  expect(changed).not.toHaveBeenCalled();
  second.removeAttribute("aria-disabled");
  reveal(document.querySelector("input")!);
  reveal(document.querySelector("input")!);
  expect(changed).toHaveBeenCalledTimes(1);
  expect(second.getAttribute("aria-selected")).toBe("true");
  expect(document.getElementById("two")!.hidden).toBe(false);
});

it("opens the outer step, then the disclosure, then the tab before focus", async () => {
  document.body.innerHTML = `<lu-steps linear count="3">
    <div data-content></div>
    <div data-content data-index="2" hidden>${details(tabs("<input required>"))}</div>
  </lu-steps>`;
  await Promise.resolve();
  const order: string[] = [];
  const disclosure = document.querySelector("details")!;
  document.querySelector("lu-steps")!.addEventListener("stepchange", (event) => {
    order.push(`step ${(event as CustomEvent).detail.step}, open ${disclosure.open}`);
  });
  document.querySelector("lu-tabs")!.addEventListener("valuechange", () => {
    order.push(`tab, open ${disclosure.open}`);
  });
  reveal(document.querySelector("input")!);
  expect(order).toEqual(["step 2, open false", "tab, open true"]);
  expect(document.querySelector<HTMLElement>("[data-index]")!.hidden).toBe(false);
});
