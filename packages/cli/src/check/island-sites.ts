// TypeScript can point at the opening tag (a prop fails on the island branch) or at an
// attribute (its value fails on both branches). Only an explicit directive on that element
// makes the serialization marker relevant. Parse the masked TSX once per affected file.
import { parseSync, Visitor } from "vite";

export function islandSites(tsx: string): Map<number, boolean> {
  const sites = new Map<number, boolean>();
  const { program } = parseSync("source.tsx", tsx);
  new Visitor({
    JSXOpeningElement({ name, attributes }) {
      const island = attributes.some(
        (attr) =>
          attr.type === "JSXAttribute" &&
          attr.name.type === "JSXNamespacedName" &&
          attr.name.namespace.name === "client",
      );
      sites.set(name.start, island);
      for (const attr of attributes) {
        if (attr.type === "JSXAttribute") sites.set(attr.name.start, island);
      }
    },
  }).visit(program);
  return sites;
}

/** Keep TypeScript's expected type and elaboration, omitting the island-only union member. */
export function plainPropMessage(message: string): string {
  return message.replace(/NotSerializable<"[^"]+"> \| | \| NotSerializable<"[^"]+">/g, "");
}
