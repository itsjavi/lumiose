import { readFileSync } from "node:fs";
import { format } from "oxfmt";
import { parseDoc, type Doc } from "../../cli/src/docs/index.ts";
import { isComponentPage } from "../../cli/src/docs/ui.ts";
import { inventory } from "./components.ts";
import { browserCallout, browserSupport } from "./browsers.ts";
import { documentationSizes } from "./size.ts";
import { generateDefaultTheme } from "./theme.ts";

async function markdownTable(headers: string[], rows: string[][]) {
  const lines = [headers, headers.map(() => "---"), ...rows].map(
    (row) => "| " + row.map((cell) => cell.replaceAll("|", "\\|")).join(" | ") + " |",
  );
  const table = await format("table.md", lines.join("\n"));
  if (table.errors.length) throw new Error(table.errors.join("\n"));
  return table.code.trim();
}

async function classTable() {
  const descriptions = JSON.parse(
    readFileSync(new URL("./classes.json", import.meta.url), "utf8"),
  ) as Record<string, [string, string]>;
  const css = generateDefaultTheme().replace(/\/\*[\s\S]*?\*\//g, "");
  const classes = new Set([...css.matchAll(/\.(lu-[\w-]+)/g)].map((match) => match[1]!));
  for (const name of Object.keys(descriptions)) {
    if (!classes.has(name)) throw new Error(`No .${name} in default.css`);
  }
  const rows = [...classes].toSorted().map((name) => {
    const cells = descriptions[name];
    if (!cells) throw new Error(`Add ${name} to scripts/classes.json`);
    return ["`" + name + "`", ...cells];
  });
  return markdownTable(["Class", "On", "Variants"], rows);
}

function sectionLink(page: Doc, section: string) {
  const title = page.content.split("\n").find((line) => line.startsWith("## " + section));
  if (!title) throw new Error(`${page.topic}: missing ${section} section`);
  const anchor = title
    .slice(3)
    .toLowerCase()
    .replace(/[^a-z -]/g, "")
    .replaceAll(" ", "-");
  return `[${page.title}](${page.topic}.md#${anchor})`;
}

async function installationTables(docs: Doc[]) {
  const capabilities: string[][] = [];
  const differences: string[][] = [];
  for (const page of docs.filter(isComponentPage)) {
    const row = inventory(page.topic);
    capabilities.push([
      sectionLink(page, "Without JavaScript"),
      row.serverRendered ? "Yes" : "No",
      row.withoutJavaScript,
      row.withoutIsland,
      row.bindings.map((key) => "`" + key + "`").join(", ") || "—",
    ]);
    differences.push([sectionLink(page, row.section), row.difference]);
  }
  return {
    matrix: await markdownTable(
      ["Component", "Server HTML", "Without JavaScript", "Without an island", "Signal bindings"],
      capabilities,
    ),
    comparison: await markdownTable(["Component", "What to use in Lumiose"], differences),
  };
}

// Component pages quote their total in kB. "adds X kB" gives the extra cost over a
// shared script. A stylesheet's size immediately follows its import path.
const shared: Record<string, string> = {
  drawer: "dialog",
  menubar: "menu",
  "context-menu": "menu",
};

export async function generateFacts(docs: Doc[]): Promise<Doc[]> {
  const size = await documentationSizes();
  const classes = await classTable();
  const { matrix, comparison } = await installationTables(docs);
  return docs.map(({ topic, content }) => {
    if (topic === "installation") {
      content = content
        .replace(/^\| Component +\| Server HTML .*(?:\n\|.*)+/m, () => matrix)
        .replace(/^\| Component +\| What to use in Lumiose .*(?:\n\|.*)+/m, () => comparison);
    }
    if (topic === "theming") {
      content = content.replace(/^\| Class +\| On +\| Variants +\|(?:\n\|.*)+/m, classes);
    }
    const support = browserSupport[topic];
    if (support) {
      const callout = /^> \*\*Browser support:\*\*.*(?:\n>.*)*/m;
      if (!callout.test(content)) throw new Error(topic + ": missing browser support callout");
      content = content.replace(callout, () => browserCallout(support));
    }
    content = content.replace(/(adds |\.css` \()?\d+(?:\.\d+)? kB\b/g, (_, prefix?: string) => {
      let value;
      if (prefix === "adds ") {
        if (topic === "popover") value = size("popover, openOnHover", "popover");
        else if (shared[topic]) value = size(topic, shared[topic]);
        else throw new Error(`No shared script for ${topic}`);
      } else value = size(prefix ? topic + ".css" : topic);
      return (prefix ?? "") + value + " kB";
    });
    return parseDoc(topic, content);
  });
}
