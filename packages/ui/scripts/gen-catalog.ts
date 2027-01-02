// The compiler runs only at docs generation time. The CLI reads the catalog shipped by the
// installed UI package, including when that version differs from the CLI's (decision-101).
import { join } from "node:path";
import {
  all,
  API,
  SymbolFlags,
  TypeFormatFlags,
  type APIRequestGenerator,
  type Checker,
  type Type,
  type Symbol as TsSymbol,
} from "typescript/sync";
import type { Doc } from "../../cli/src/docs/index.ts";
import {
  uiMarkdownCatalog,
  type UiCatalog,
  type UiComponent,
  type UiProp,
} from "../../cli/src/docs/ui.ts";
import { inventory } from "./components.ts";

const ui = join(import.meta.dirname, "..");

function* propOf(checker: Checker, part: string, symbol: TsSymbol): APIRequestGenerator<UiProp> {
  const required = !(symbol.flags & SymbolFlags.Optional);
  const [tags, comment, value] = yield* all(
    symbol.getJsDocTags.gen(checker),
    symbol.getDocumentationComment.gen(checker),
    checker.getTypeOfSymbol.gen(symbol),
  );
  const deprecated = tags.find((tag) => tag.name === "deprecated");
  const description = [comment, deprecated && `Deprecated. ${deprecated.text ?? ""}`]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const defaultTag = tags.find((tag) => tag.name === "default");
  const fallback =
    defaultTag?.text ??
    /\bDefault:? `([^`]+)`/.exec(description)?.[1] ??
    /\bDefault: (.+?)(?:\.(?: |$)|$)/.exec(description)?.[1] ??
    /\bDefault (\d+)\./.exec(description)?.[1];
  // Strip optionality only at the top level, preserving null and callbacks returning undefined.
  let type = yield* checker.typeToString.gen(value, undefined, TypeFormatFlags.NoTruncation);
  if (!required && type.endsWith(" | undefined")) {
    const present = yield* value.getNonNullableType.gen();
    type = (yield* present.getCallSignatures.gen()).length
      ? yield* checker.typeToString.gen(present, undefined, TypeFormatFlags.NoTruncation)
      : type.slice(0, -" | undefined".length);
  }
  return { part, name: symbol.name, type, required, default: fallback, description };
}

/** A documented prop may also be a native attribute (including aria-*) or JSX's bind:x. */
function* accepts(
  checker: Checker,
  props: Type | undefined,
  name: string,
): APIRequestGenerator<boolean> {
  if (!props) return false;
  if (yield* props.getProperty.gen(name)) return true;
  if (name.startsWith("bind:")) {
    const key = name.slice(5);
    return (
      !!props.getProperty(key) &&
      !!props.getProperty(`on${key[0]!.toUpperCase()}${key.slice(1)}Change`)
    );
  }
  const key = checker.getStringLiteralType(name);
  return props.getIndexInfos().some((info) => checker.isTypeAssignableTo(key, info.keyType));
}

// Check the tables before formatting any types or reading JSDoc. Send the lookups
// for a page together instead of making a compiler round trip for every row.
function checkTable(api: API, checker: Checker, page: UiComponent, parts: Map<string, Type>) {
  const valid = api.batch(
    ...page.props.map(({ part, name }) => accepts(checker, parts.get(part), name)),
  );
  page.props.forEach(({ part, name }, index) => {
    if (!valid[index])
      throw new Error(`${page.topic}: API table lists unknown prop ${part}.${name}`);
  });
}

function componentOf(
  api: API,
  page: UiComponent,
  parts: Map<string, Type>,
  checker: Checker,
  src: string,
): UiComponent {
  const component: UiComponent = {
    ...page,
    parts: [],
    props: [],
    events: page.events.filter((event) => event.name.startsWith("on:")),
  };
  const requests: APIRequestGenerator<UiProp>[] = [];
  for (const [name, props] of parts) {
    // The ContextMenu table groups Menu's reused parts as `Item` … `SubmenuTrigger`.
    const renders =
      page.parts.find((part) => part.name === name)?.renders ??
      (page.name === "ContextMenu"
        ? page.parts.find((part) => part.name === "ContextMenu.Item")?.renders
        : undefined);
    if (!renders) throw new Error(`${page.topic}: missing Anatomy for ${name}`);
    const ref = props.getProperty("ref");
    const element =
      ref && checker.getTypeOfSymbol(ref).getNonNullableType().getAliasTypeArguments()[0];
    component.parts.push({ name, renders, elementProps: element && checker.typeToString(element) });
    for (const symbol of props.getProperties()) {
      // Standalone themed patterns also inherit render from the shared part types.
      if (
        symbol.name !== "render" &&
        !symbol.declarations.some((decl) => decl.path.startsWith(src))
      )
        continue;
      requests.push(propOf(checker, name, symbol));
    }
  }
  component.props = api.batch(...requests);
  for (const prop of component.props) {
    if (/^on[A-Z]/.test(prop.name)) {
      component.events.push({
        part: prop.part,
        name: prop.name,
        type: prop.type,
        description: prop.description,
      });
    }
  }
  return component;
}

// The copy-in patterns have one shared guide and no headless export. Describe their native
// elements here and read their props from the same files lumiose ui add copies.
const patterns: Record<
  string,
  { file: string; renders: Record<string, string>; hooks?: string[] }
> = {
  Empty: {
    file: "empty",
    renders: {
      Root: "div",
      Header: "header",
      Media: "div",
      Title: "h3 by default",
      Description: "p",
      Content: "div",
    },
    hooks: ["data-variant", "data-title", "data-description"],
  },
  Card: {
    file: "card",
    renders: {
      Root: "div",
      Header: "header",
      Title: "h3",
      Description: "p",
      Content: "div",
      Footer: "footer",
    },
  },
  Badge: { file: "badge", renders: { Badge: "span" }, hooks: ["data-variant"] },
  Kbd: { file: "kbd", renders: { Kbd: "kbd" } },
  KbdGroup: { file: "kbd", renders: { KbdGroup: "span" } },
  ButtonGroup: {
    file: "button-group",
    renders: { ButtonGroup: 'div role="group" (requires aria-label or aria-labelledby)' },
    hooks: ["data-orientation"],
  },
  Label: { file: "label", renders: { Label: "label" }, hooks: ["data-disabled"] },
  Table: {
    file: "table",
    renders: {
      Root: "table inside a focusable region (requires aria-label or aria-labelledby)",
      Row: "tr",
      Head: "th",
      Cell: "td",
    },
    hooks: ["data-selected", "data-align"],
  },
  Skeleton: {
    file: "skeleton",
    renders: {
      Root: 'div role="status" aria-busy="true" with a localized name',
      Item: 'div aria-hidden="true"',
    },
    hooks: ["data-shape"],
  },
};

function addParts(checker: Checker, target: TsSymbol, name: string, parts: Map<string, Type>) {
  const type = checker.getTypeOfSymbol(target);
  const flat = type.getCallSignatures().length > 0;
  for (const member of flat ? [target] : type.getProperties()) {
    // Namespace objects also expose helpers such as Toast.createToastManager.
    if (!flat && !/^[A-Z]/.test(member.name)) continue;
    const signature = checker.getTypeOfSymbol(member).getCallSignatures()[0];
    if (!signature) continue;
    const part = flat ? name : `${name}.${member.name}`;
    parts.set(part, checker.getTypeOfSymbol(signature.getParameters()[0]!));
  }
}

export function generateUiCatalog(docs: readonly Doc[]): UiCatalog {
  const pages = uiMarkdownCatalog(docs);
  const config = join(ui, "tsconfig.json");
  const api = new API();
  try {
    const project = api.createSnapshot({ openProjects: [config] }).getConfiguredProject(config)!;
    const { checker, program } = project;
    const src = api.getCanonicalFileName(join(ui, "src/").replaceAll("\\", "/"));
    const index = program.getSourceFile(join(ui, "src/index.ts"))!;
    const exports = checker.getExportsOfModule(checker.getSymbolAtLocation(index)!);
    const byPage = new Map<UiComponent, Map<string, Type>>();
    for (const exported of exports) {
      const { name } = exported;
      if (!/^[A-Z]/.test(name)) continue;
      const target =
        exported.flags & SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
      if (!(target.flags & SymbolFlags.Value)) continue;
      const page = pages.components.find(
        (candidate) => candidate.name === name || candidate.aliases.includes(name),
      );
      const parts = (page && byPage.get(page)) ?? new Map<string, Type>();
      addParts(checker, target, name, parts);
      if (parts.size === 0) continue;
      if (!page) throw new Error(`No component page for ${name}`);
      byPage.set(page, parts);
    }
    for (const page of pages.components) {
      const parts = byPage.get(page);
      if (!parts) throw new Error(`No component export for ${page.topic}`);
      checkTable(api, checker, page, parts);
    }
    const components = pages.components.map((page) => {
      const component = componentOf(api, page, byPage.get(page)!, checker, src);
      const { summary, serverRendered, withoutJavaScript, withoutIsland, bindings } = inventory(
        page.topic,
      );
      component.indexSummary = summary;
      component.capabilities = { serverRendered, withoutJavaScript, withoutIsland, bindings };
      return component;
    });
    const themed = api.getCanonicalFileName(join(ui, "themed/").replaceAll("\\", "/"));
    for (const [name, { file, renders, hooks = [] }] of Object.entries(patterns)) {
      const source = program.getSourceFile(join(ui, "themed", file + ".tsx"))!;
      const target = checker
        .getExportsOfModule(checker.getSymbolAtLocation(source)!)
        .find((s) => s.name === name);
      if (!target) throw new Error(`Missing themed export ${name} in ${file}.tsx`);
      const parts = new Map<string, Type>();
      addParts(checker, target, name, parts);
      const page: UiComponent = {
        name,
        aliases: name === "ButtonGroup" ? [file] : [],
        topic: "ui/themed-components",
        summary: `lumiose ui add ${file}`,
        imports: [`import { ${name} } from "#/components/ui/${file}.tsx";`],
        parts: Object.entries(renders).map(([part, element]) => ({
          name: part === name ? name : `${name}.${part}`,
          renders: element,
        })),
        props: [],
        events: [],
        styling: [`lu-${name === "KbdGroup" ? "kbd-group" : file}`, ...hooks],
        capabilities: {
          serverRendered: true,
          withoutJavaScript: "Yes",
          withoutIsland: "Yes",
          bindings: [],
        },
      };
      components.push(componentOf(api, page, parts, checker, themed));
    }
    return { components, theme: pages.theme };
  } finally {
    api.close();
  }
}
