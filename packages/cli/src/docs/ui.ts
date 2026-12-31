// @lumiose/ui's docs (decision-64): they ship in the package (`node_modules/@lumiose/ui/docs`) and
// match its own version, so `lumiose docs` and the MCP server read them from the project's install,
// below the `ui/` topic prefix (`ui/README`, `ui/dialog`). Newer versions also ship the catalog generated
// from their TypeScript exports (decision-101).

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Doc } from "./index.ts";

export const UI_PACKAGE = "@lumiose/ui";
/** The topic prefix of the UI pages in `lumiose docs` and the MCP. */
export const UI_PREFIX = "ui/";

/**
 * The docs directory of the @lumiose/ui installed in `root`'s `node_modules` (or a parent's), or
 * undefined. A plain lookup: `require.resolve` would also search `NODE_PATH`, which package
 * managers' bin shims set to their store, where another package's dependency may sit.
 */
export function uiDocsDir(root: string): string | undefined {
  for (let dir = root; ; dir = dirname(dir)) {
    const docs = join(dir, "node_modules", UI_PACKAGE, "docs/");
    if (existsSync(docs)) return docs;
    if (dirname(dir) === dir) return undefined;
  }
}

/** A UI docs page is a component page when it has the template's Anatomy section (decision-64). */
export function isComponentPage(doc: Doc): boolean {
  return /^## Anatomy$/m.test(doc.content);
}

export interface UiPart {
  /** `Dialog.Root`. */
  name: string;
  /** What it renders, from the Anatomy table. */
  renders: string;
  /** Element type whose native props the part accepts, e.g. HTMLButtonElement. */
  elementProps?: string;
}

export interface UiProp {
  part: string;
  name: string;
  type: string;
  /** Missing from older versions with only Markdown docs. */
  required?: boolean;
  default?: string | undefined;
  description: string;
}

export interface UiEvent {
  part: string;
  /** A callback prop (`onOpenChange`) or a native event (`on:close`). */
  name: string;
  type?: string | undefined;
  description?: string | undefined;
}

export interface UiCapabilities {
  serverRendered: boolean;
  /** What remains usable before the component script runs. */
  withoutJavaScript: string;
  /** Includes conditions such as "Links only" for Pagination. */
  withoutIsland: string;
  /** Two-way props on the root or a named part, e.g. "open" or "Input.value". */
  bindings: string[];
}

export interface UiIndexEntry {
  /** Absent from older UI packages. */
  capabilities?: UiCapabilities;
  aliases: string[];
  name: string;
  /** The docs topic, `ui/dialog`. */
  topic: string;
  summary: string | undefined;
}

export interface UiComponent extends UiIndexEntry {
  /** Short description for the index, alongside the full page summary. */
  indexSummary?: string;
  /** The import lines of the Headless section's import block. */
  imports: string[];
  parts: UiPart[];
  props: UiProp[];
  events: UiEvent[];
  /** Classes, attributes, selectors and custom properties the Headless section names. */
  styling: string[];
}

export interface UiCatalog {
  components: UiComponent[];
  /** The cascade layers and the default theme's custom properties, from the index and guides. */
  theme: { layers: string[]; properties: string[] };
}

/** Read only the installed catalog when available. Older packages ship just the pages. */
export function uiCatalog(dir: string, fallback: () => readonly Doc[]): UiCatalog {
  const path = join(dir, "catalog.json");
  if (existsSync(path)) return JSON.parse(readFileSync(path, "utf8")) as UiCatalog;
  return uiMarkdownCatalog(fallback());
}

/** Page metadata for the generator, and a complete fallback for older installs. */
export function uiMarkdownCatalog(docs: readonly Doc[]): UiCatalog {
  const components = docs
    .filter(isComponentPage)
    .map(parseComponent)
    .toSorted((a, b) => a.name.localeCompare(b.name));
  // A page may show a related export in its Anatomy table. Prefer that export's own page.
  const names = new Set(components.map((component) => component.name));
  for (const component of components) {
    component.aliases = component.aliases.filter((alias) => !names.has(alias));
  }
  // The index and the guides (Theming) name the layers and the theme's properties.
  const spans = docs
    .filter((doc) => !isComponentPage(doc))
    .flatMap((doc) => codeSpans(doc.content));
  return {
    components,
    theme: {
      layers: unique(spans.flatMap((span) => span.match(/\blu\.[a-z]+\b/g) ?? [])),
      properties: unique(spans.filter((span) => /^--lu-[\w-]+$/.test(span))),
    },
  };
}

/** The `##` section `name` of a page, without its heading. */
function section(content: string, name: string): string {
  const lines = content.split("\n");
  const start = lines.findIndex((line) => line === `## ${name}` || line.startsWith(`## ${name} `));
  if (start === -1) return "";
  let end = start + 1;
  let fence = false;
  for (; end < lines.length; end++) {
    if (lines[end]!.startsWith("```")) fence = !fence;
    if (!fence && lines[end]!.startsWith("## ")) break;
  }
  return lines.slice(start + 1, end).join("\n");
}

/** Cells of a Markdown table row (`\|` is a pipe inside a cell). */
function cells(row: string): string[] {
  return row
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

/** `` `Root` `` → `Root`. */
function unquote(text: string): string {
  return text.replace(/^`(.*)`$/, "$1");
}

function codeSpans(markdown: string): string[] {
  const prose = markdown.replace(/^```[\s\S]*?^```/gm, "");
  return [...prose.matchAll(/`([^`\n]+)`/g)].map((match) => match[1]!);
}

function unique<T>(items: readonly T[]): T[] {
  return [...new Set(items)];
}

/** A styling hook: a class, data attribute, selector or custom property, without spaces. */
const HOOK =
  /^(?:\.?lu-[\w-]+|data-[\w-]+(?:="[^"]*")?|--[\w-]+|::?[\w-]+(?:\(\S*\))?|\[[^\]\s]+\]|[a-z][\w-]*(?:\[[^\]\s]+\]|::?[\w-]+(?:\(\S*\))?)+)$/;

function parseComponent(doc: Doc): UiComponent {
  const name = doc.title.replaceAll(" ", "");
  const slug = doc.topic.replace(/^ui\//, "");
  const aliases = unique([doc.title, slug]).filter((alias) => alias !== name);
  const qualify = (part: string) =>
    part === name || part.includes(".") ? part : `${name}.${part}`;
  const headless = section(doc.content, "Headless");
  const imports = (/^```ts\n([\s\S]*?)^```/m.exec(headless)?.[1] ?? "")
    .split("\n")
    .filter((line) => line.startsWith("import "));

  const parts: UiPart[] = [];
  for (const row of section(doc.content, "Anatomy").split("\n")) {
    if (!row.startsWith("|")) continue;
    const [part, renders] = cells(row);
    for (const token of codeSpans(part ?? "")) {
      if (token.includes(".")) {
        const owner = token.split(".")[0]!;
        if (owner !== name && !aliases.includes(owner)) aliases.push(owner);
      }
      parts.push({ name: qualify(token), renders: renders ?? "" });
    }
  }

  const props: UiProp[] = [];
  const events: UiEvent[] = [];
  let current = [name];
  let columns: string[] = [];
  for (const line of section(doc.content, "API").split("\n")) {
    if (line.startsWith("### ")) {
      current = line
        .slice(4)
        .split(/, | and /)
        .map((part) => qualify(unquote(part)));
    }
    if (line.startsWith("**Differences from ")) break;
    const bullet = /^- \*\*`([\w.]+)`\*\*/.exec(line);
    if (bullet) current = [qualify(bullet[1]!)];
    if (line.startsWith("|")) {
      const row = cells(line);
      if (row[0] === "Prop") columns = row;
      if (!columns.length) continue;
      const on = codeSpans(row[columns.indexOf("On")] ?? "").map(qualify);
      const type = row[columns.indexOf("Type")] ?? "";
      const fallback = row[columns.indexOf("Default")];
      const description = row.at(-1) ?? "";
      for (const prop of codeSpans(row[0]!)) {
        for (const part of on.length ? on : current) {
          const entry = {
            part,
            name: prop,
            type: type.replaceAll("`", ""),
            default: fallback ? unquote(fallback) : undefined,
            description,
          };
          props.push(entry);
          if (/^on[A-Z]/.test(prop)) {
            events.push({ part, name: prop, type: entry.type, description });
          }
        }
      }
    } else {
      columns = [];
    }
    for (const [, event] of line.matchAll(/`(on:[a-z]+)`/g)) {
      const part = current[0]!;
      if (
        parts.some((candidate) => candidate.name === part) &&
        !events.some((known) => known.part === part && known.name === event)
      ) {
        events.push({ part, name: event! });
      }
    }
  }

  return {
    name,
    aliases,
    topic: UI_PREFIX + slug,
    summary: doc.summary,
    imports,
    parts,
    props,
    events,
    styling: unique(codeSpans(headless).filter((span) => HOOK.test(span))),
  };
}
