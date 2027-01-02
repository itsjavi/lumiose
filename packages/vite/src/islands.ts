// The island manifest (spec §5.5, §7.4): `virtual:lumiose/islands` maps every island ref
// (`<module>#<export>`, as in the server's island records) to a lazy import of the component:
//
//   export default { "/src/components/Team.stsx#TeamPanel": () => import("/src/components/Team.stsx").then((m) => m["TeamPanel"]) };
//
// The island loader (TASK-18) imports it in the client environment; in a client build each
// entry becomes its own chunk. Call sites are found in two ways: every Lumiose module the plugin
// compiles reports its `meta.islands`, and the first load of the manifest compiles every Lumiose
// module under the project root once, because route modules (where most call sites live) are in
// the server graph, which is built after the client.

import { relative } from "node:path";
import type { IslandMeta } from "@lumiose/compiler";
import { normalizePath } from "vite";
import type { ScannedModule } from "./scan.ts";

export const ISLANDS = "virtual:lumiose/islands";
export const ISLANDS_ID = "\0lumiose:islands";

interface Island {
  module: string;
  export: string;
}

export class IslandRegistry {
  readonly #islands = new Map<string, Island>();
  readonly #byCaller = new Map<string, Map<string, Island>>();
  #scanned = false;

  /** Replaces the call sites recorded for `caller`; true when the manifest entries changed. */
  set(caller: string, islands: readonly IslandMeta[]): boolean {
    if (islands.length === 0) {
      if (!this.#byCaller.delete(caller)) return false;
      return this.#rebuild();
    }
    const next = new Map<string, Island>();
    for (const island of islands) {
      next.set(island.ref, { module: island.module, export: island.export });
    }
    const prev = this.#byCaller.get(caller);
    if (
      prev !== undefined &&
      prev.size === next.size &&
      [...next].every(
        ([ref, item]) =>
          prev.get(ref)?.module === item.module && prev.get(ref)?.export === item.export,
      )
    ) {
      return false;
    }
    this.#byCaller.set(caller, next);
    return this.#rebuild();
  }

  /** Removes entries owned by or targeting a deleted `file`; true when the manifest changed. */
  delete(file: string, root: string): boolean {
    const normalized = normalizePath(file);
    const rel = normalizePath(relative(root, normalized));
    const rootModule = !rel.startsWith("../") && !/^[a-zA-Z]:/.test(rel) ? `/${rel}` : undefined;
    let touched = this.#byCaller.delete(normalized);
    for (const [caller, entries] of this.#byCaller) {
      for (const [ref, island] of entries) {
        if (
          island.module === normalized ||
          (rootModule !== undefined && island.module === rootModule)
        ) {
          entries.delete(ref);
          touched = true;
        }
      }
      if (entries.size === 0) this.#byCaller.delete(caller);
    }
    return touched && this.#rebuild();
  }

  /** Records the call sites of every Lumiose module under the root (./scan.ts), once. */
  scan(project: () => readonly ScannedModule[]): void {
    if (this.#scanned) return;
    this.#scanned = true;
    for (const module of project()) this.set(normalizePath(module.file), module.islands);
  }

  #rebuild(): boolean {
    const next = new Map<string, Island>();
    for (const entries of this.#byCaller.values()) {
      for (const [ref, island] of entries) {
        if (!next.has(ref)) next.set(ref, island);
      }
    }
    if (
      next.size === this.#islands.size &&
      [...next].every(
        ([ref, item]) =>
          this.#islands.get(ref)?.module === item.module &&
          this.#islands.get(ref)?.export === item.export,
      )
    ) {
      return false;
    }
    this.#islands.clear();
    for (const [ref, island] of next) this.#islands.set(ref, island);
    return true;
  }

  /** The module of each island ref (`<module>#<export>`) → the specifier the manifest imports. */
  modules(): Map<string, string> {
    const modules = new Map<string, string>();
    for (const [ref, island] of this.#islands) {
      const hash = ref.lastIndexOf("#");
      modules.set(hash === -1 ? ref : ref.slice(0, hash), island.module);
    }
    return modules;
  }

  /** The manifest module, with refs in a stable order. */
  code(): string {
    const entries = [...this.#islands]
      .toSorted(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(
        ([ref, island]) =>
          `  ${JSON.stringify(ref)}: () => import(${JSON.stringify(island.module)}).then((m) => m[${JSON.stringify(island.export)}]),`,
      );
    return `export default {\n${entries.join("\n")}\n};\n`;
  }
}
