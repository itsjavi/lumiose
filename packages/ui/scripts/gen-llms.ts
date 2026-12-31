// Generates the MCP catalog and llms files of @lumiose/ui (decision-64): the index and
// guides, then every component page. The generator is @lumiose/cli's, shared with lumiose's docs.
// `--check` writes nothing and exits 1 when a file is out of date.
//
//   node packages/ui/scripts/gen-llms.ts [--check]

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { format } from "oxfmt";
import { generateUiLlms } from "../../cli/src/docs/generate.ts";
import { loadDocs } from "../../cli/src/docs/index.ts";
import { generateUiCatalog } from "./gen-catalog.ts";
import { generateFacts } from "./doc-facts.ts";

const docs = fileURLToPath(new URL("../docs/", import.meta.url));
const check = process.argv.includes("--check");

const read = (path: string) => {
  try {
    return readFileSync(path, "utf8");
  } catch {
    return undefined;
  }
};

const pages = await generateFacts(loadDocs(docs));
const files = generateUiLlms(pages);
for (const page of pages) files.set(page.topic + ".md", page.content);
const catalog = await format("catalog.json", JSON.stringify(generateUiCatalog(pages)));
if (catalog.errors.length) throw new Error(catalog.errors.join("\n"));
files.set("catalog.json", catalog.code);
const stale = [...files].filter(([path, content]) => read(join(docs, path)) !== content);
if (check) {
  for (const [path] of stale) console.error(`docs/${path} is out of date.`);
  if (stale.length > 0) console.error("Run: pnpm --filter @lumiose/ui docs:gen");
  process.exitCode = stale.length > 0 ? 1 : 0;
} else {
  for (const [path, content] of stale) writeFileSync(join(docs, path), content);
  console.log(`UI docs: ${stale.length} file(s) written.`);
}
