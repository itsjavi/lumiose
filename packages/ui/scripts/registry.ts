// TASK-663, decision-106. The package ships the manifest and sources. Only release:ui freezes
// their contents and the new version into the site's snapshot. Preview the workspace without
// a release with: node packages/ui/scripts/registry.ts > .local/registry.json
import { readFileSync } from "node:fs";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const ui = fileURLToPath(new URL("..", import.meta.url));
const registry = "https://lumiose.dev/r/";

interface Manifest {
  $schema: string;
  name: string;
  homepage: string;
  items: {
    name: string;
    type: "registry:ui";
    title: string;
    description: string;
    dependencies?: string[];
    registryDependencies?: string[];
    files: { path: string; type: "registry:ui" }[];
    meta?: { lumiose: { variants?: Record<string, string[]> } };
  }[];
}

/** One file per URL, stored together so replacing the snapshot also removes retired items. */
export function registrySnapshot(version: string, dir = ui, baseUrl = registry) {
  const manifest: Manifest = JSON.parse(readFileSync(join(dir, "registry.json"), "utf8"));
  const items = manifest.items.map((item) => {
    const files = item.files.map((file) => ({
      ...file,
      // shadcn resolves @ui through aliases.ui (src/components/ui unless configured).
      target: `@ui/${basename(file.path)}`,
    }));
    const css = files.filter(({ path }) => path.endsWith(".css"));
    const dependencies = new Set(item.dependencies);
    dependencies.delete("@lumiose/ui");
    dependencies.add(`@lumiose/ui@${version}`);
    return {
      ...item,
      $schema: "https://ui.shadcn.com/schema/registry-item.json",
      dependencies: [...dependencies],
      registryDependencies: (item.registryDependencies ?? []).map((url) =>
        url.replace(registry, baseUrl),
      ),
      files,
      css: Object.fromEntries(css.map(({ path }) => [`@import "./${basename(path)}"`, {}])),
      docs: `Check ui.css for ${css.map(({ path }) => basename(path)).join(", ")}. Import ui.css after @lumiose/ui/styles.css in the root layout. ${manifest.homepage}`,
      meta: { lumiose: { ...item.meta?.lumiose, ui: version } },
    };
  });
  const contents = items.map((item) => ({
    ...item,
    files: item.files.map((file) => ({
      ...file,
      content: readFileSync(join(dir, file.path), "utf8"),
    })),
  }));
  return {
    "registry.json": { ...manifest, items },
    ...Object.fromEntries(contents.map((item) => [`${item.name}.json`, item])),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { version } = JSON.parse(readFileSync(join(ui, "package.json"), "utf8"));
  console.log(JSON.stringify(registrySnapshot(version), null, 2));
}
