// @vitest-environment happy-dom
// DOM unit tests for InlineAutocomplete's trigger detection, multi-trigger filtering, keyboard
// arbitration, cancelable `itemselect`, trailing-space handling, and `filter="none"` async mode.
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  findTriggerMatch,
  type InlineAutocompleteElement,
  type InlineAutocompleteItemSelectDetail,
} from "./inline-autocomplete.script.ts";

function mountFixture(opts?: {
  triggers?: string[];
  filter?: string;
  insertSpace?: boolean;
  textarea?: boolean;
}) {
  const root = document.createElement("lu-inline-autocomplete") as InlineAutocompleteElement;
  root.id = "iac";
  root.setAttribute("data-triggers", JSON.stringify(opts?.triggers ?? ["@", "/", "$"]));
  if (opts?.filter) root.setAttribute("filter", opts.filter);
  if (opts?.insertSpace === false) root.setAttribute("insert-space", "false");

  const control = document.createElement(opts?.textarea ? "textarea" : "input");
  if (!opts?.textarea) {
    control.setAttribute("role", "combobox");
    control.setAttribute("aria-expanded", "false");
    control.setAttribute("aria-haspopup", "listbox");
  }
  control.setAttribute("aria-autocomplete", "list");
  control.setAttribute("aria-controls", "iac-list");
  control.setAttribute("data-inline-control", "");

  const popup = document.createElement("div");
  popup.id = "iac-popup";
  popup.setAttribute("popover", "manual");
  popup.setAttribute("data-side", "bottom");
  popup.setAttribute("data-align", "start");
  // Stub popover APIs missing in happy-dom.
  Object.defineProperty(popup, "showPopover", {
    configurable: true,
    value: () => popup.setAttribute("data-open-stub", ""),
  });
  Object.defineProperty(popup, "hidePopover", {
    configurable: true,
    value: () => popup.removeAttribute("data-open-stub"),
  });
  const origMatches = popup.matches.bind(popup);
  Object.defineProperty(popup, "matches", {
    configurable: true,
    value: (selector: string) =>
      selector === ":popover-open" ? popup.hasAttribute("data-open-stub") : origMatches(selector),
  });

  const list = document.createElement("div");
  list.id = "iac-list";
  list.setAttribute("role", "listbox");

  const people = document.createElement("div");
  people.setAttribute("role", "group");
  people.setAttribute("data-trigger", "@");
  people.innerHTML =
    '<div role="presentation">People</div>' +
    '<div id="opt-ada" role="option" data-value="@ada">Ada Lovelace</div>' +
    '<div id="opt-grace" role="option" data-value="@grace">Grace Hopper</div>' +
    '<div id="opt-off" role="option" data-value="@off" aria-disabled="true">Disabled Person</div>';

  const commands = document.createElement("div");
  commands.setAttribute("role", "group");
  commands.setAttribute("data-trigger", "/");
  commands.innerHTML =
    '<div role="presentation">Commands</div>' +
    '<div id="opt-sum" role="option" data-value="/summarize">Summarize</div>' +
    '<div id="opt-clear" role="option" data-value="/clear">Clear draft</div>';

  const empty = document.createElement("div");
  empty.id = "iac-empty";
  empty.setAttribute("role", "status");
  empty.hidden = true;
  empty.textContent = "No matches.";

  list.append(people, commands);
  popup.append(list, empty);
  root.append(control, popup);
  document.body.append(root);
  return { root, control, popup, list, people, commands, empty };
}

function typeText(control: HTMLInputElement | HTMLTextAreaElement, text: string, caret?: number) {
  control.value = text;
  const pos = caret ?? text.length;
  control.setSelectionRange(pos, pos);
  control.dispatchEvent(new Event("input", { bubbles: true }));
}

describe("findTriggerMatch", () => {
  it("matches at start, after whitespace, and after opening punctuation", () => {
    expect(findTriggerMatch("@ad", 3, ["@", "/"])).toEqual({
      trigger: "@",
      query: "ad",
      start: 0,
      end: 3,
    });
    expect(findTriggerMatch("hi /sum", 7, ["@", "/"])).toEqual({
      trigger: "/",
      query: "sum",
      start: 3,
      end: 7,
    });
    expect(findTriggerMatch("(@gr", 4, ["@", "/"])).toEqual({
      trigger: "@",
      query: "gr",
      start: 1,
      end: 4,
    });
  });

  it("ignores emails, words, and whitespace-broken tokens", () => {
    expect(findTriggerMatch("ada@example", 11, ["@"])).toBeNull();
    expect(findTriggerMatch("hello world", 11, ["@"])).toBeNull();
    expect(findTriggerMatch("@ada lovelace", 13, ["@"])).toBeNull();
  });

  it("prefers longer multi-char triggers over prefix triggers", () => {
    expect(findTriggerMatch("{{var", 5, ["{", "{{"])?.trigger).toBe("{{");
  });
});

describe("InlineAutocompleteElement", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("filters static multi-trigger groups, moves highlight with arrows, and inserts with space", () => {
    const { root, control, people, commands } = mountFixture({ textarea: true });
    control.focus();

    // Closed: Enter is not intercepted.
    const closedEnter = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    control.dispatchEvent(closedEnter);
    expect(closedEnter.defaultPrevented).toBe(false);

    // Type `@` -> opens People, hides Commands, highlights first option.
    typeText(control, "Hello @");
    expect(root.open).toBe(true);
    expect(control.hasAttribute("aria-expanded")).toBe(false);
    expect(control.hasAttribute("aria-haspopup")).toBe(false);
    expect(control.getAttribute("aria-controls")).toBe("iac-list");
    expect(people.hidden).toBe(false);
    expect(commands.hidden).toBe(true);
    expect(control.getAttribute("aria-activedescendant")).toBe("opt-ada");

    // ArrowDown skips disabled item and moves to Grace.
    control.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
    );
    expect(control.getAttribute("aria-activedescendant")).toBe("opt-grace");
    control.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
    );
    expect(control.getAttribute("aria-activedescendant")).toBe("opt-ada");

    // ArrowUp wraps to Grace (skipping disabled).
    control.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }),
    );
    expect(control.getAttribute("aria-activedescendant")).toBe("opt-grace");

    // Enter replaces `@` with `@grace ` and fires input.
    const inputSpy = vi.fn();
    control.addEventListener("input", inputSpy);
    const openEnter = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    control.dispatchEvent(openEnter);
    expect(openEnter.defaultPrevented).toBe(true);
    expect(control.value).toBe("Hello @grace ");
    expect(inputSpy).toHaveBeenCalled();
    expect(root.open).toBe(false);
    expect(control.hasAttribute("aria-expanded")).toBe(false);
    expect(control.hasAttribute("aria-activedescendant")).toBe(false);
  });

  it("tracks the active option when the list is its own popover", () => {
    const { control, popup, list } = mountFixture({ textarea: true });
    popup.replaceChildren(...list.childNodes);
    popup.id = "standalone";
    popup.setAttribute("role", "listbox");
    control.focus();
    typeText(control, "@ad");
    expect(control.getAttribute("aria-controls")).toBe(popup.id);
    expect(control.getAttribute("aria-activedescendant")).toBe("opt-ada");
    expect(control.hasAttribute("aria-expanded")).toBe(false);
  });

  it("avoids doubling whitespace and supports insertSpace=false", () => {
    const { control } = mountFixture();
    control.focus();
    typeText(control, "@ad world", 3);
    control.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }),
    );
    expect(control.value).toBe("@ada world");

    document.body.innerHTML = "";
    const noSpace = mountFixture({ insertSpace: false });
    noSpace.control.focus();
    typeText(noSpace.control, "@ad");
    noSpace.control.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    expect(noSpace.control.value).toBe("@ada");
  });

  it("supports cancelable itemselect for action triggers and fires triggerchange/querychange", () => {
    const { root, control } = mountFixture();
    const triggers: (string | null)[] = [];
    const queries: string[] = [];
    let preventedValue = "";
    root.addEventListener("triggerchange", (e) => {
      triggers.push((e as CustomEvent<{ trigger: string | null }>).detail.trigger);
    });
    root.addEventListener("querychange", (e) => {
      queries.push((e as CustomEvent<{ query: string }>).detail.query);
    });
    root.addEventListener("itemselect", (e) => {
      const event = e as CustomEvent<InlineAutocompleteItemSelectDetail>;
      if (event.detail.value === "/clear") {
        event.preventDefault();
        preventedValue = event.detail.value;
      }
    });

    control.focus();
    typeText(control, "/cl");
    expect(triggers).toEqual(["/"]);
    expect(queries).toEqual(["cl"]);

    control.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    expect(preventedValue).toBe("/clear");
    expect(control.value).toBe("/cl");
    expect(root.open).toBe(false);
  });

  it("keeps all items visible in filter=none mode and shows Empty when zero items exist", () => {
    const { root, control, empty } = mountFixture({ filter: "none" });
    control.focus();
    typeText(control, "@zzz");
    expect(root.open).toBe(true);
    expect(document.getElementById("opt-ada")!.hidden).toBe(false);
    expect(document.getElementById("opt-grace")!.hidden).toBe(false);
    expect(empty.hidden).toBe(true);
  });
});
