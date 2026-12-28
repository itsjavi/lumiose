// @vitest-environment happy-dom
import { describe, expect, it } from "vitest";
import { flush, signal } from "../core/index.ts";
import {
  applyScope,
  bind,
  setAttr,
  setClass,
  setNonce,
  setProp,
  setStyle,
  setStyleProperty,
  setText,
  template,
  toggleClass,
} from "./index.ts";

describe("setText", () => {
  it("writes strings and numbers; nullish and booleans render nothing", () => {
    const node = document.createTextNode("x");
    setText(node, 42);
    expect(node.data).toBe("42");
    // Numbers reach the DOM unconverted (TASK-245); the text is still String(number)'s.
    for (const value of [-0, 1.5, Number.NaN, -Infinity, 1e21]) {
      setText(node, value);
      expect(node.data).toBe(String(value));
    }
    setText(node, null);
    expect(node.data).toBe("");
    setText(node, "a");
    setText(node, false);
    expect(node.data).toBe("");
  });

  it("works as a bind apply function and only writes on change", () => {
    const node = document.createTextNode("");
    const label = signal("a");
    let writes = 0;
    bind(node, label, (n, v) => {
      writes++;
      setText(n, v);
    });
    expect(node.data).toBe("a");
    label.set("b");
    flush();
    expect(node.data).toBe("b");
    label.set("b");
    flush();
    expect(writes).toBe(2);
  });
});

describe("setAttr", () => {
  it("removes on nullish/false, sets '' on true, stringifies the rest", () => {
    const el = document.createElement("input");
    setAttr(el, "disabled", true);
    expect(el.getAttribute("disabled")).toBe("");
    setAttr(el, "disabled", false);
    expect(el.hasAttribute("disabled")).toBe(false);
    setAttr(el, "tabindex", 3);
    expect(el.getAttribute("tabindex")).toBe("3");
    setAttr(el, "tabindex", undefined);
    expect(el.hasAttribute("tabindex")).toBe(false);
    setAttr(el, "title", null);
    expect(el.hasAttribute("title")).toBe(false);
  });

  it("writes booleans of aria-* and enumerated attributes as 'true'/'false'", () => {
    const el = document.createElement("div");
    for (const name of [
      "aria-hidden",
      "aria-expanded",
      "draggable",
      "spellcheck",
      "contenteditable",
    ]) {
      setAttr(el, name, false);
      expect(el.getAttribute(name), name).toBe("false");
      setAttr(el, name, true);
      expect(el.getAttribute(name), name).toBe("true");
      setAttr(el, name, null);
      expect(el.hasAttribute(name), name).toBe(false);
    }
    setAttr(el, "aria-label", "Close");
    expect(el.getAttribute("aria-label")).toBe("Close");
  });
});

describe("setProp", () => {
  it("sets DOM properties; nullish clears string properties", () => {
    const input = document.createElement("input");
    setProp(input, "value", "hello");
    expect(input.value).toBe("hello");
    setProp(input, "value", undefined);
    expect(input.value).toBe("");
    setProp(input, "checked", true);
    expect(input.checked).toBe(true);
  });

  it("removes the attribute behind a number property on nullish: progress and meter (TASK-407)", () => {
    for (const tag of ["progress", "meter"] as const) {
      const el = document.createElement(tag);
      setProp(el, "value", 0.4);
      expect(el.value).toBe(0.4);
      expect(() => setProp(el, "value", undefined)).not.toThrow();
      expect(el.hasAttribute("value")).toBe(false);
      setProp(el, "value", 0.6);
      expect(el.value).toBe(0.6);
      setProp(el, "value", null);
      expect(el.hasAttribute("value")).toBe(false);
    }
  });
});

describe("setClass", () => {
  it("accepts strings, records and nested arrays", () => {
    const el = document.createElement("div");
    setClass(el, ["a  b", { c: true, d: false }, [null, false, ["e"]]]);
    expect(el.className).toBe("a b c e");
  });

  it("diffs against what it applied, leaving other classes and scope tokens alone", () => {
    const el = document.createElement("div");
    el.setAttribute("data-l-x", "");
    el.classList.add("external");
    setClass(el, { a: true, b: true });
    expect(el.className).toBe("external a b");
    setClass(el, "b c");
    expect(el.className).toBe("external b c");
    setClass(el, null);
    expect(el.className).toBe("external");
    expect(el.hasAttribute("data-l-x")).toBe(true);
  });

  it("toggleClass toggles one class", () => {
    const el = document.createElement("div");
    toggleClass(el, "hot", 1);
    expect(el.classList.contains("hot")).toBe(true);
    toggleClass(el, "hot", 0);
    expect(el.classList.contains("hot")).toBe(false);
  });
});

describe("setStyle", () => {
  it("applies strings and kebab-case objects with custom properties", () => {
    const el = document.createElement("div");
    setStyle(el, "color: red");
    expect(el.style.color).toBe("red");
    setStyle(el, { "background-color": "blue", "--progress": 0.5 });
    expect(el.style.color).toBe("");
    expect(el.style.backgroundColor).toBe("blue");
    expect(el.style.getPropertyValue("--progress")).toBe("0.5");
  });

  it("diffs objects: only changed keys are written, missing and falsy keys removed", () => {
    const el = document.createElement("div");
    const writes: string[] = [];
    const setProperty = el.style.setProperty.bind(el.style);
    el.style.setProperty = (name: string, value: string | null) => {
      writes.push(name);
      setProperty(name, value);
    };
    setStyle(el, { color: "red", "font-size": "2px" });
    setStyle(el, { color: "red", "font-size": "3px", margin: false });
    expect(writes).toEqual(["color", "font-size", "font-size"]);
    expect(el.style.fontSize).toBe("3px");
    setStyle(el, { color: "red" });
    expect(el.style.fontSize).toBe("");
    setStyle(el, undefined);
    expect(el.style.color).toBe("");
  });

  it("setStyleProperty removes on nullish/false", () => {
    const el = document.createElement("div");
    setStyleProperty(el, "--x", "1px");
    expect(el.style.getPropertyValue("--x")).toBe("1px");
    setStyleProperty(el, "--x", false);
    expect(el.style.getPropertyValue("--x")).toBe("");
  });
});

describe("applyScope", () => {
  it("sets each scope token as an empty attribute", () => {
    const el = document.createElement("div");
    applyScope(el, "data-l-p1 data-l-p2");
    expect(el.getAttribute("data-l-p1")).toBe("");
    expect(el.getAttribute("data-l-p2")).toBe("");
    applyScope(el, undefined);
    expect(el.attributes.length).toBe(2);
  });

  it("adds .name tokens as classes, which setClass then leaves alone (decision-85)", () => {
    const el = document.createElement("div");
    el.className = "lum-own";
    const value = signal<string>("a");
    bind(el, value, setClass);
    applyScope(el, ".lum-p1  .lum-p2");
    expect(el.className).toBe("lum-own a lum-p1 lum-p2");
    value.set("b");
    flush();
    expect(el.className).toBe("lum-own lum-p1 lum-p2 b");
    expect(el.hasAttribute(".lum-p1")).toBe(false);
  });

  it("handles Object.prototype property names as CSS class names", () => {
    const el = document.createElement("div");
    setClass(el, "constructor");
    expect(el.classList.contains("constructor")).toBe(true);
    setClass(el, "");
    expect(el.className).toBe("");
    setClass(el, "a");
    setClass(el, "a toString __proto__");
    expect(el.classList.contains("toString")).toBe(true);
    expect(el.classList.contains("__proto__")).toBe(true);
    setClass(el, "a");
    expect(el.classList.contains("toString")).toBe(false);
    expect(el.classList.contains("__proto__")).toBe(false);
  });
});

describe("setNonce", () => {
  it("gives a script or style the page's CSP nonce, keeping an explicit one (TASK-142)", () => {
    const meta = document.createElement("meta");
    meta.setAttribute("property", "csp-nonce");
    meta.nonce = "n0nce";
    document.head.appendChild(meta);
    const style = document.createElement("style");
    setNonce(style);
    expect(style.nonce).toBe("n0nce");
    const own = document.createElement("script");
    own.nonce = "own";
    setNonce(own);
    expect(own.nonce).toBe("own");
    meta.remove();
  });
});

describe("custom elements (TASK-326)", () => {
  class RichList extends HTMLElement {
    items: unknown;
    open = false;
    href = "";
  }
  if (customElements.get("rich-list") === undefined) customElements.define("rich-list", RichList);

  it("writes the element's own properties as they are, everything else as attributes", () => {
    const el = document.createElement("rich-list") as RichList;
    const items = [{ id: 1 }];
    setAttr(el, "items", items);
    setAttr(el, "open", false);
    setAttr(el, "title", "list");
    setAttr(el, "data-x", 1);
    expect(el.items).toBe(items);
    expect(el.open).toBe(false);
    expect(el.hasAttribute("items")).toBe(false);
    // Properties every element has stay attributes, as do names the element does not define.
    expect(el.getAttribute("title")).toBe("list");
    expect(el.getAttribute("data-x")).toBe("1");
    // URL strings keep the attribute check.
    setAttr(el, "href", "javascript:alert(1)");
    expect(el.href.startsWith("javascript:")).toBe(false);
  });

  it("imports templates with custom elements, so bindings see defined elements upgraded", () => {
    const el = template("<div><rich-list></rich-list></div>")().firstChild as RichList;
    expect(el).toBeInstanceOf(RichList);
    setAttr(el, "items", [1]);
    expect(el.items).toEqual([1]);
    // A tag that is not defined yet gets attributes.
    const unknown = template("<late-list></late-list>")();
    setAttr(unknown, "items", "a");
    expect(unknown.getAttribute("items")).toBe("a");
  });
});
