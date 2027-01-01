// Resolve JSX tags against the file's value imports. A slot belongs to the caller's
// render tree, including when a Root wraps the island or is itself part of the slot.
import type { Diagnostic } from "@lumiose/compiler";
import { viteEntry } from "../project.ts";

export const UI_ENTRY = /^@lumiose\/ui(?:\/[\w-]+)?$/;

export async function uiUsage(tsx: string, root?: string) {
  const diagnostics: Diagnostic[] = [];
  const components = new Set<string>();
  let entry: string;
  try {
    entry = viteEntry(root);
  } catch (error) {
    // Without a project parser the bundled server still reports all compiler diagnostics.
    if ((error as NodeJS.ErrnoException).code === "MODULE_NOT_FOUND")
      return { components, diagnostics };
    throw error;
  }
  const { parseSync, Visitor }: typeof import("vite") = await import(entry);
  if (!parseSync || !Visitor) return { components, diagnostics };
  const { program } = parseSync("source.tsx", tsx);
  const named = new Map<string, string>();
  const namespaces = new Set<string>();
  for (const statement of program.body) {
    if (
      statement.type !== "ImportDeclaration" ||
      statement.importKind === "type" ||
      !UI_ENTRY.test(statement.source.value)
    )
      continue;
    for (const specifier of statement.specifiers) {
      if (specifier.type === "ImportNamespaceSpecifier") namespaces.add(specifier.local.name);
      if (
        specifier.type === "ImportSpecifier" &&
        specifier.importKind !== "type" &&
        specifier.imported.type === "Identifier"
      ) {
        named.set(specifier.local.name, specifier.imported.name);
      }
    }
  }

  const ancestors: { root?: string; island?: string }[] = [];
  new Visitor({
    JSXElement({ openingElement: { name, attributes } }) {
      const tag = tsx.slice(name.start, name.end);
      const path = tag.split(/\s*\.\s*/);
      const local = path.shift()!;
      const component = namespaces.has(local) ? path.shift() : named.get(local);
      if (component) components.add(component);
      const part = path.length === 1 ? path[0] : undefined;
      const frame: (typeof ancestors)[number] = {};
      if (component && part === "Root") {
        frame.root = component;
      } else if (component && part && !ancestors.some((ancestor) => ancestor.root === component)) {
        const island = ancestors.findLast((ancestor) => ancestor.island)?.island;
        if (island) {
          const root = `<${tag.slice(0, tag.lastIndexOf("."))}.Root>`;
          diagnostics.push({
            code: "LUM4012",
            severity: "error",
            message: `<${tag}> is passed into the island ${island}, so it renders in the page, outside the ${root} that the island renders.`,
            span: { start: name.start, end: name.end },
            labels: [],
            help: `pass the items to the island as data, and render ${root} and its parts inside the island.`,
            docs: "errors/LUM4012",
          });
        }
      }
      for (const attr of attributes) {
        if (
          attr.type === "JSXAttribute" &&
          attr.name.type === "JSXNamespacedName" &&
          attr.name.namespace.name === "client"
        ) {
          frame.island = `<${tag} client:${attr.name.name.name}>`;
          break;
        }
      }
      ancestors.push(frame);
    },
    "JSXElement:exit"() {
      ancestors.pop();
    },
  }).visit(program);
  return { components, diagnostics };
}
