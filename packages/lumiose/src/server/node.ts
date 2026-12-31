// SSR nodes and escaping (spec §6.4: string concatenation with fused escaping).
//
// Hole protocol for `ssr()` (contract doc-2 §3): holes come from the runtime helpers.
// - A string hole is HTML that a helper already escaped or serialized (`attr`, `text`, `insert`…).
// - An `SSRHtml` node is rendered HTML (`ssr`, components, `list`, `branch`, `island`).
// - A thenable resolves to one of the above.
// Values that reach content positions (`insert`, component results, children) go through
// `content()`, which escapes plain strings as text. Nodes are branded instances, so user data
// shaped like `{ t: "<script>" }` is never mistaken for HTML.

import type { SSRNode } from "../contract/server.ts";

/**
 * Starts a deferred attribute's placeholder (./later.ts, ./attrs.ts), before the render's random
 * prefix. It holds `"` and `<!`, which every serialization and escape the renderer applies changes
 * (attribute values and JSON escape `"`, text and JSON scripts escape `<`, raw text `<!`): a copy
 * of rendered HTML in an attribute, a text, a script or an island's props cannot be resolved
 * there, out of an attribute position.
 */
export const LATER_START = '\uE000"<!';
/** Ends a placeholder, after the prefix and the attribute's index. */
export const LATER_END = "\uE001";
const LATER = /\uE000"<![0-9a-f]{16}:\d+\uE001/;

/** Already-escaped HTML (the contract's `SSRNode`). */
export class SSRHtml implements SSRNode {
  readonly t: string;

  constructor(value: string) {
    this.t = value;
  }

  // JSON.stringify(children) can put this HTML in an attribute, script or island record.
  // Never send a placeholder there, or force a read before the remaining siblings render.
  toJSON(): { t: string } {
    if (LATER.test(this.t)) {
      throw new TypeError("Cannot serialize rendered HTML with pending deferred attributes.");
    }
    return { t: this.t };
  }
}

/** A dynamic text hole inside an island: `ssr()` separates adjacent ones with `<!--!-->`. */
export class TextHole extends SSRHtml {}

export type Html = string | Promise<string>;

export function html(value: Html): SSRHtml | Promise<SSRHtml> {
  return typeof value === "string" ? new SSRHtml(value) : value.then(toNode);
}

function toNode(value: string): SSRHtml {
  return new SSRHtml(value);
}

/** Joins HTML pieces in order; async only when a piece is a promise. */
export function join(pieces: readonly Html[]): Html {
  let out = "";
  for (let i = 0; i < pieces.length; i++) {
    const piece = pieces[i]!;
    if (typeof piece !== "string") {
      return Promise.all(pieces).then((all) => all.join(""));
    }
    out += piece;
  }
  return out;
}

/** Wraps HTML between two strings, keeping it sync when possible. */
export function wrap(open: string, inner: Html, close: string): Html {
  return typeof inner === "string"
    ? open + inner + close
    : inner.then((value) => open + value + close);
}

export function isThenable(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    typeof (value as { then?: unknown }).then === "function"
  );
}

// --- Escaping ----------------------------------------------------------------------------------

// Only the characters the HTML tokenizer acts on are escaped (as Solid, Svelte and Marko do): `&`
// (character references) and `<` (tags, and the end tag of `<title>`/`<textarea>`) in text, `&` and
// `"` in double-quoted attribute values. `>` and `'` parse as themselves there, so the DOM is the
// same as with the client's text and attribute writes (./parity.test.ts).

/** Escapes text content: `&` and `<`. */
export function escapeText(value: string): string {
  return escapeWith(value, "<", "&lt;");
}

/** Escapes a double-quoted attribute value: `&` and `"`. */
export function escapeAttr(value: string): string {
  return escapeWith(value, '"', "&quot;");
}

// The hot path of server rendering: `indexOf` scans (vectorized by V8) find the next `&` and the
// next `delimiter`; unchanged runs are sliced, and a string with neither is returned as is.
function escapeWith(value: string, delimiter: string, entity: string): string {
  let amp = value.indexOf("&");
  let delim = value.indexOf(delimiter);
  if (amp < 0 && delim < 0) return value;
  let out = "";
  let from = 0;
  while (amp >= 0 || delim >= 0) {
    if (delim < 0 || (amp >= 0 && amp < delim)) {
      out += from === amp ? "&amp;" : value.slice(from, amp) + "&amp;";
      from = amp + 1;
      amp = value.indexOf("&", from);
    } else {
      out += from === delim ? entity : value.slice(from, delim) + entity;
      from = delim + 1;
      delim = value.indexOf(delimiter, from);
    }
  }
  return from < value.length ? out + value.slice(from) : out;
}

/** Escapes a value for text (default) or double-quoted attribute context. Nullish and booleans render nothing. */
export function escape(value: unknown, attribute?: boolean): string {
  if (value == null || typeof value === "boolean") return "";
  const text = typeof value === "string" ? value : String(value);
  return attribute === true ? escapeAttr(text) : escapeText(text);
}

/** Serializes data for a `<script type="application/json">`: `<` cannot open `</script>` or `<!--`. */
export function jsonForScript(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

/** A `<` and the character after it, when that could open a tag, an end tag or a comment. */
const TAG_START = /<([A-Za-z!/?])/g;

/**
 * The text of a `<script>` or `<style>` (`tag`), which HTML does not decode: written as it is,
 * except that the character after a `<` that could open a tag, an end tag or a comment (a letter,
 * `!`, `/`, `?`) is escaped: a letter as `\u0062` in a script and `\62 ` in a style, the others as
 * `\!`, `\/`, `\?`. They read back the same in JavaScript and CSS strings, identifiers and regular
 * expressions, and leave the HTML parser no tag to open: the text cannot end the element, nor
 * open a tag where the element ends up inside `<svg>` or `<math>` (a component whose root is a
 * `<style>`), whose `<style>` and `<script>` text is parsed as markup (TASK-495). In a JSON script
 * (`json`), every `<` becomes `\u003c`, like `jsonForScript`. Nullish and booleans render nothing.
 * The compiler writes static text the same way (`raw_text`, codegen/client/html.rs).
 */
export function rawText(value: unknown, tag: string, json?: boolean): string {
  if (value == null || typeof value === "boolean") return "";
  const text = String(value);
  if (json === true) return text.replace(/</g, "\\u003c");
  if (!text.includes("<")) return text;
  const style = tag === "style";
  return text.replace(TAG_START, (_, next: string) => {
    if (next === "!" || next === "/" || next === "?") return `<\\${next}`;
    const hex = next.charCodeAt(0).toString(16);
    return style ? `<\\${hex} ` : `<\\u00${hex}`;
  });
}
