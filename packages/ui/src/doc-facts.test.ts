import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { loadDocs } from "../../cli/src/docs/index.ts";
import { isComponentPage, type UiCatalog } from "../../cli/src/docs/ui.ts";
import { browserCallout, browserSupport } from "../scripts/browsers.ts";
import { components, inventory } from "../scripts/components.ts";
import { generateFacts } from "../scripts/doc-facts.ts";

const docs = loadDocs(fileURLToPath(new URL("../docs/", import.meta.url)));
const page = (topic: string) => docs.find((doc) => doc.topic === topic)!.content;

it("quotes the measured Brotli sizes, theme rows and browser support in the shipped pages", async () => {
  for (const { topic, content } of await generateFacts(docs)) {
    expect(page(topic), `${topic}.md: run pnpm --filter @lumiose/ui docs:gen`).toBe(content);
  }
}, 30000);

it("takes every browser version from the shared support data", () => {
  for (const { topic, content } of docs) {
    const support = browserSupport[topic];
    const callout = support && browserCallout(support);
    if (callout) expect(content, topic).toContain(callout);
    expect(callout ? content.replace(callout, "") : content, topic).not.toMatch(
      /\b(?:Chrome|Chromium|Edge|Firefox|Safari|WebKit)(?: from)?\s+\d/i,
    );
  }
});

it("keeps browser notes and measured script sizes in callouts", () => {
  for (const { topic, content } of docs.filter(isComponentPage)) {
    expect(content, topic).toMatch(/^> \*\*Browser support:\*\*/m);
    const prose = content
      .replace(/^> \*\*Script:\*\* .*?\d+\.\d+ kB.*$/gm, "")
      .replace(/\.css` \(\d+\.\d+ kB/g, "");
    expect(prose, topic).not.toMatch(/\d+(?:\.\d+)? kB\b/);
  }
});

it("lists every class selector in default.css once in the theming table", () => {
  const css = readFileSync(new URL("./themes/default.css", import.meta.url), "utf8").replace(
    /\/\*[\s\S]*?\*\//g,
    "",
  );
  const names = new Set([...css.matchAll(/\.(lu-[\w-]+)/g)].map((match) => match[1]));
  const rows = [...page("theming").matchAll(/^\| `(lu-[\w-]+)` +\|/gm)];
  expect(rows.map((match) => match[1]).toSorted()).toEqual([...names].toSorted());
});

it("links every component from the README component index", () => {
  const index = page("README").split("## Components\n")[1]!.split("\n## ")[0]!;
  for (const { topic } of docs.filter(isComponentPage)) expect(index).toContain(`](${topic}.md)`);
});

it("matches each fallback to the component's Without JavaScript section and links both tables", () => {
  const pages = docs.filter(isComponentPage);
  expect(Object.keys(components).toSorted()).toEqual(pages.map((doc) => doc.topic).toSorted());
  const installation = page("installation");
  for (const { topic, content } of pages) {
    const row = inventory(topic);
    const section = content.split(/^## Without JavaScript.*$/m)[1]!.split(/^## /m)[0]!;
    expect(section.replace(/\s+/g, " "), topic).toContain(row.evidence);
    expect(installation, topic).toContain(row.withoutJavaScript);
    expect(installation, topic).toContain(row.difference);
    expect(installation.split("](" + topic + ".md#").length - 1, topic).toBe(2);
  }
});

it("lists exactly the exported two-way prop and callback pairs on their parts", () => {
  const catalog = JSON.parse(
    readFileSync(new URL("../docs/catalog.json", import.meta.url), "utf8"),
  ) as UiCatalog;
  for (const { topic, props, capabilities } of catalog.components) {
    const bindings: string[] = [];
    for (const { part, name } of props) {
      const callback = "on" + name[0]!.toUpperCase() + name.slice(1) + "Change";
      if (!props.some((prop) => prop.part === part && prop.name === callback)) continue;
      const member = part.split(".")[1];
      bindings.push(!member || member === "Root" ? name : member + "." + name);
    }
    expect(capabilities?.bindings.toSorted(), topic).toEqual(bindings.toSorted());
    // The copy-in patterns share one guide and have no headless inventory row.
    if (topic === "ui/themed-components") continue;
    expect(inventory(topic).bindings.toSorted(), topic).toEqual(bindings.toSorted());
  }
});
