// @vitest-environment happy-dom
// A parent checkbox's toggle in a Checkbox Group (TASK-366), on server HTML: the user's choice →
// all → none → the choice again, with disabled children kept as they are and a value the app set
// from outside taken as the new choice (Base UI 1.10, #6414). examples/ui-e2e runs it in browsers.
import { afterEach, beforeAll, expect, it } from "vitest";

beforeAll(async () => {
  await import("./checkbox.script.ts");
});

afterEach(() => {
  document.body.innerHTML = "";
});

function group(boxes: string) {
  document.body.innerHTML = `<form><fieldset role="group"><input type="checkbox" data-parent id="parent">${boxes}</fieldset></form>`;
  const parent = document.getElementById("parent") as HTMLInputElement;
  const box = (id: string) => document.getElementById(id) as HTMLInputElement;
  const ids = [...document.querySelectorAll("input:not([data-parent])")].map(({ id }) => id);
  const checked = () => ids.filter((id) => box(id).checked);
  const toggles = (count: number) =>
    Array.from({ length: count }, () => {
      parent.click();
      return checked();
    });
  return { box, toggles };
}

const abc =
  '<input type="checkbox" id="a"><input type="checkbox" id="b"><input type="checkbox" id="c">';

it("cycles the user's choice, all, none and the choice again", () => {
  const { box, toggles } = group(abc);
  box("a").click();
  expect(toggles(4)).toEqual([["a", "b", "c"], [], ["a"], ["a", "b", "c"]]);
});

it("comes back to the server's partial state", () => {
  const { toggles } = group(
    '<input type="checkbox" id="a" checked><input type="checkbox" id="b"><input type="checkbox" id="c">',
  );
  expect(toggles(3)).toEqual([["a", "b", "c"], [], ["a"]]);
});

it("checks all when only disabled children are checked", () => {
  const { toggles } = group(
    '<input type="checkbox" id="a"><input type="checkbox" id="b"><input type="checkbox" id="d" checked disabled>',
  );
  expect(toggles(3)).toEqual([["a", "b", "d"], ["d"], ["a", "b", "d"]]);
});

it("takes a value the app set from outside as the choice to come back to", () => {
  const { box, toggles } = group(abc);
  box("a").click();
  // A controlled value changes the boxes without a change event.
  box("a").checked = false;
  box("b").checked = true;
  expect(toggles(3)).toEqual([["a", "b", "c"], [], ["b"]]);
});

it("forgets the parent's last output once the user changes a child", () => {
  const { box, toggles } = group(abc);
  box("a").click();
  expect(toggles(2)).toEqual([["a", "b", "c"], []]);
  box("b").click();
  // The app then clears the group externally to match the parent's earlier empty output.
  box("b").checked = false;
  expect(toggles(1)).toEqual([["a", "b", "c"]]);
});

it("redirects Shift+Tab to the first enabled radio when the checked radio is disabled (Base UI #6193)", () => {
  document.body.innerHTML = `<button id="before">Before</button>
    <fieldset id="rg" role="radiogroup">
      <input type="radio" name="plan" id="r-a" checked disabled>
      <input type="radio" name="plan" id="r-b">
      <input type="radio" name="plan" id="r-c">
    </fieldset>
    <button id="after">After</button>`;
  const before = document.getElementById("before") as HTMLButtonElement;
  const after = document.getElementById("after") as HTMLButtonElement;
  const rg = document.getElementById("rg") as HTMLFieldSetElement;
  const b = document.getElementById("r-b") as HTMLInputElement;
  const c = document.getElementById("r-c") as HTMLInputElement;

  // Tab keydown from outside gives the group a transient tab stop (WebKit skips the group otherwise),
  // and focusing the group hands focus straight to the first enabled radio and drops tabindex.
  before.focus();
  before.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }),
  );
  expect(rg.getAttribute("tabindex")).toBe("0");
  rg.focus();
  rg.dispatchEvent(new FocusEvent("focusin", { bubbles: true, relatedTarget: before }));
  expect(document.activeElement).toBe(b);
  expect(rg.hasAttribute("tabindex")).toBe(false);

  // Tabbing while already inside the group does not re-add tabindex on the fieldset.
  b.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));
  expect(rg.hasAttribute("tabindex")).toBe(false);

  // Shift+Tab landing on the last radio still redirects to the first enabled radio.
  c.focus();
  c.dispatchEvent(new FocusEvent("focusin", { bubbles: true, relatedTarget: after }));
  expect(document.activeElement).toBe(b);

  // If the first enabled radio is disabled before focusin reaches the group, redirect to the next.
  after.focus();
  after.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }),
  );
  expect(rg.getAttribute("tabindex")).toBe("0");
  b.disabled = true;
  rg.focus();
  rg.dispatchEvent(new FocusEvent("focusin", { bubbles: true, relatedTarget: after }));
  expect(document.activeElement).toBe(c);
  expect(rg.hasAttribute("tabindex")).toBe(false);
  b.disabled = false;

  // keyup / window.blur clean up transient tabindex when focus does not enter the group.
  before.focus();
  before.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }),
  );
  expect(rg.getAttribute("tabindex")).toBe("0");
  document.dispatchEvent(new KeyboardEvent("keyup", { key: "Tab", bubbles: true }));
  expect(rg.hasAttribute("tabindex")).toBe(false);

  // Existing tabindex on a fieldset is preserved, and prevented Tab keydowns do not mutate it.
  rg.setAttribute("tabindex", "-1");
  before.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }),
  );
  expect(rg.getAttribute("tabindex")).toBe("-1");
  document.dispatchEvent(new KeyboardEvent("keyup", { key: "Tab", bubbles: true }));
  expect(rg.getAttribute("tabindex")).toBe("-1");
  rg.removeAttribute("tabindex");

  const prevented = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
  prevented.preventDefault();
  before.dispatchEvent(prevented);
  expect(rg.hasAttribute("tabindex")).toBe(false);
});
