// The index supplies names, order and edges. Fetch only the selected items from the same
// directory, never a dependency's URL or a file path supplied by a remote registry.
import { z } from "zod";
import { CheckFailure } from "../check/diagnostics.ts";
import type { ThemedItem } from "./index.ts";

const fileSchema = z.object({
  path: z
    .string()
    .regex(/^(?:[a-z0-9-]+\/)*[a-z][a-z0-9-]*\.(?:css|tsx)$/)
    .refine((path) => path.split("/").at(-1) !== "ui.css"),
});
const item = z.object({
  name: z.string().regex(/^[a-z][a-z0-9-]*$/),
  title: z.string().optional(),
  description: z.string().optional(),
  files: z.array(fileSchema).min(1),
  registryDependencies: z.array(z.string()).default([]),
  meta: z.object({
    lumiose: z.object({ ui: z.string().regex(/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/) }),
  }),
});
const index = z.object({ items: z.array(item) });
const full = item.extend({ files: z.array(fileSchema.extend({ content: z.string() })).min(1) });

async function read<T>(url: URL, schema: z.ZodType<T>): Promise<T> {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(15_000), redirect: "error" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = schema.safeParse(await response.json());
    if (!result.success) throw new Error("Invalid Lumiose registry data.");
    return result.data;
  } catch (error) {
    throw new CheckFailure(`Cannot read ${url}: ${(error as Error).message}`);
  }
}

export async function remoteRegistry(value: string) {
  const url = URL.parse(value);
  if (!url || !["http:", "https:"].includes(url.protocol) || url.username || url.password) {
    throw new CheckFailure("--registry needs an HTTP or HTTPS registry URL.");
  }
  if (!url.pathname.endsWith("/registry.json")) {
    url.pathname = `${url.pathname.replace(/\/$/, "")}/registry.json`;
  }
  const base = new URL(".", url);
  const registry = await read(url, index);
  const version = registry.items[0]?.meta.lumiose.ui;
  if (!version) throw new CheckFailure(`No themed components have been published at ${url}.`);
  const entries = new Map(registry.items.map((entry) => [entry.name, entry]));
  if (entries.size !== registry.items.length) throw new CheckFailure(`Duplicate item in ${url}.`);
  const dependencies = (entry: z.infer<typeof item>) =>
    entry.registryDependencies.map((ref) => {
      const name = ref.startsWith(base.href)
        ? ref.slice(base.href.length).replace(/\.json$/, "")
        : ref.replace(/^https:\/\/lumiose\.dev\/r\/(.+)\.json$/, "$1").replace(/^@lumiose\//, "");
      if (!entries.has(name))
        throw new CheckFailure(`Unknown dependency of ${entry.name} in ${url}.`);
      return name;
    });
  const items = registry.items.map((entry) => {
    if (entry.meta.lumiose.ui !== version) throw new CheckFailure(`Mixed UI versions in ${url}.`);
    return { ...entry, registryDependencies: dependencies(entry) };
  });
  async function load(selected: ThemedItem) {
    const path = new URL(`${selected.name}.json`, base);
    const result = await read(path, full);
    const entry = entries.get(selected.name)!;
    if (
      result.name !== entry.name ||
      result.meta.lumiose.ui !== version ||
      result.files.length !== entry.files.length ||
      result.files.some((f, i) => f.path !== entry.files[i]!.path) ||
      dependencies(result).join() !== selected.dependencies.join()
    ) {
      throw new CheckFailure(
        `${path} does not match ${url}. Try again after the registry updates.`,
      );
    }
    for (const [i, file] of result.files.entries()) selected.files[i]!.content = file.content;
  }
  return { items, version, load, url };
}
