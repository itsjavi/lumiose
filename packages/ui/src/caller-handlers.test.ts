// A spread can carry any on:x, even on a custom element. The listener after it must be made
// with chained() once in the part, outside the spread's reactive getters (TASK-652, TASK-692).
import { globSync, readFileSync } from "node:fs";
import { parseSync, Visitor } from "vite";
import { expect, it } from "vitest";

function unchained(source: string): string[] {
  const { program, errors } = parseSync("part.tsx", source);
  expect(errors).toEqual([]);
  const problems: string[] = [];
  const blocks: Set<string>[] = [];
  new Visitor({
    BlockStatement() {
      blocks.push(new Set());
    },
    "BlockStatement:exit"() {
      blocks.pop();
    },
    VariableDeclaration({ kind, declarations }) {
      if (kind !== "const") return;
      for (const { id, init } of declarations) {
        if (
          id.type === "Identifier" &&
          init?.type === "CallExpression" &&
          init.callee.type === "Identifier" &&
          init.callee.name === "chained"
        ) {
          blocks.at(-1)?.add(id.name);
        }
      }
    },
    JSXOpeningElement({ attributes }) {
      // Menu.Root, ContextMenu.Popup and NavigationMenu.Root put their handlers on hosts
      // without a spread. They need no exemption if they ever start taking caller props.
      let spread = false;
      for (const attribute of attributes) {
        if (attribute.type === "JSXSpreadAttribute") {
          spread = true;
          continue;
        }
        const { name, value } = attribute;
        if (!spread || name.type !== "JSXNamespacedName" || name.namespace.name !== "on") continue;
        if (
          value?.type === "JSXExpressionContainer" &&
          value.expression.type === "Identifier" &&
          blocks.at(-1)?.has(value.expression.name)
        )
          continue;
        const line = source.slice(0, name.start).split("\n").length;
        problems.push(`line ${line}: on:${name.name.name} needs a listener created with chained()`);
      }
    },
  }).visit(program);
  return problems;
}

it("chains every native listener after a spread in a part", () => {
  const src = new URL(".", import.meta.url);
  const files = globSync("**/*.tsx", { cwd: src, exclude: ["**/*.test.tsx"] });
  expect(files.length).toBeGreaterThan(0);
  for (const file of files) {
    expect(unchained(readFileSync(new URL(file, src), "utf8")), file).toEqual([]);
  }
});

it("catches an overwritten listener on the same element, ignoring comments and strings", () => {
  const part = `
    function Input({ "on:input": nativeInput, ...rest }) {
      // <input {...rest} on:input={own} />
      const example = "<input {...rest} on:input={own} />";
      const handle = chained(() => nativeInput, own);
      return <div {...rest}><input on:input={own} /><input {...rest} on:input={handle} /></div>;
    }`;
  expect(unchained(part)).toEqual([]);
  const broken = part.replace("on:input={handle}", "on:input={own}");
  expect(unchained(broken)).toEqual(["line 6: on:input needs a listener created with chained()"]);
});
