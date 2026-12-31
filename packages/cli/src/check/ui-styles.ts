// LUM3022 is a page check. A stylesheet imported by a sibling route cannot
// supply the current page, even when both use the same component module.
import type { RouteManifest } from "lumiose/internal/app/routes/manifest.ts";
import { join, sep } from "node:path";
import type { FileDiagnostics } from "./index.ts";
import type { ModuleHost } from "./modules.ts";
import type { CompiledSource } from "./project-checks.ts";
import { loadCompiler } from "./shadow.ts";

const STRUCTURAL_CSS = /^@lumiose\/ui\/[\w-]+\.css$/;
const MODULE = /\.(?:[cm]?[jt]sx?|stsx|css)$/;

export async function uiStyleDiagnostics(
  manifest: RouteManifest,
  compiled: ReadonlyMap<string, CompiledSource>,
  components: ReadonlyMap<string, ReadonlySet<string>>,
  host: ModuleHost,
): Promise<FileDiagnostics[]> {
  // Cache edges, not reachability: each route has its own roots and cycles.
  const edges = new Map<string, { styled: boolean; imports: string[] }>();
  async function importsOf(file: string) {
    const cached = edges.get(file);
    if (cached) return cached;
    const css = file.endsWith(".css");
    const specifiers = css
      ? cssImports((await host.load(file)) ?? "")
      : await staticImports(file, compiled.get(file), host);
    const styled = specifiers.some((specifier) => STRUCTURAL_CSS.test(specifier));
    const imports: string[] = [];
    if (!styled) {
      for (const specifier of specifiers) {
        // CSS also accepts paths relative to the sheet without a leading "./".
        const relative =
          css && !specifier.startsWith("/") ? host.resolve(`./${specifier}`, file) : null;
        const path = relative ?? host.resolve(specifier, file);
        if (
          path &&
          path.startsWith(host.root + sep) &&
          !path.includes(sep + "node_modules" + sep) &&
          MODULE.test(path)
        )
          imports.push(path);
      }
    }
    const edge = { styled, imports };
    edges.set(file, edge);
    return edge;
  }

  const reports: FileDiagnostics[] = [];
  for (const route of manifest.routes) {
    if (route.kind !== "page") continue;
    const file = join(host.root, route.file);
    const names = new Set<string>();
    const files = new Set([...route.layouts.map((layout) => join(host.root, layout)), file]);
    let styled = false;
    for (const source of files) {
      const edge = await importsOf(source);
      if (edge.styled) {
        styled = true;
        break;
      }
      for (const name of components.get(source) ?? []) names.add(name);
      for (const target of edge.imports) files.add(target);
    }
    if (styled || !names.size) continue;
    const list = [...names].toSorted().slice(0, 4).join(", ");
    reports.push({
      file,
      diagnostics: [
        {
          code: "LUM3022",
          severity: "warning",
          message: `this page renders @lumiose/ui components (${list}), but no @lumiose/ui structural CSS reaches it, so popups and panels won't be positioned or hidden.`,
          span: { start: 0, end: 0 },
          labels: [],
          help: 'import "@lumiose/ui/styles.css" once in the root layout (src/routes/layout.stsx).',
          docs: "errors/LUM3022",
        },
      ],
    });
  }
  return reports;
}

// The normal compiler pass covers .stsx and .tsx. A .ts barrel can
// re-export a component or import styles for its side effects.
async function staticImports(file: string, compiled: CompiledSource | undefined, host: ModuleHost) {
  let result = compiled?.result;
  if (!result) {
    const text = await host.load(file);
    if (!text) return [];
    result = (await loadCompiler()).compile(text, file, { sourceMap: false, emitCss: false });
  }
  return (result.meta.imports ?? [])
    .filter((entry) => !entry.dynamic)
    .map((entry) => entry.specifier);
}

function cssImports(text: string): string[] {
  const imports: string[] = [];
  const rules = text.replace(/\/\*[\s\S]*?\*\//g, "");
  for (const match of rules.matchAll(
    /@import\s+(?:url\(\s*)?(?:"([^"]+)"|'([^']+)'|([^\s;)]+))/gi,
  )) {
    imports.push((match[1] ?? match[2] ?? match[3])!);
  }
  return imports;
}
