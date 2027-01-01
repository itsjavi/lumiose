// @vitest-environment happy-dom
// Hydration against real compiler output (TASK-18): each case compiles one source for both
// targets, renders islands with the server runtime, parses the HTML into the document, then
// hydrates it with the island loader and the client runtime. Claimed nodes keep their identity,
// awaits replay from the records, and mismatches fall back to a client render.
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { compile, type CompileOptions } from "@lumiose/compiler";
import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";
import type { Renderable } from "../contract/client.ts";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runInRequestScope, type RequestScope } from "../app/server/scope.ts";
import { flush } from "../core/index.ts";
import { resetStates } from "../core/state.ts";
import {
  createComponent,
  island,
  rawText,
  renderToStream,
  renderToString,
} from "../server/index.ts";
import { hydrate } from "./hydrate.ts";
import { loadIslands } from "./islands.ts";

// happy-dom replaces the global `URL`, so paths are built with node:path.
const src = resolve(import.meta.dirname, "..");
const IMPORTS = {
  client: { "lumiose/dom/hot": "dom/hot.ts", "lumiose/dom": "dom/index.ts", lumiose: "index.ts" },
  server: { "lumiose/server": "server/index.ts", lumiose: "index.server.ts" },
} as const;
// Compiled modules go to packages/lumiose/test/out (ignored), inside the Vite root.
const out = resolve(src, "../test/out/hydrate");
mkdirSync(out, { recursive: true });
let counter = 0;

type Module = Record<string, any>;

/** Compiles `source` for both targets and imports the two modules. */
async function load(
  source: string,
  options: {
    hot?: boolean;
    states?: string[];
    strictCsp?: boolean;
    /** Compile as `.stsx` with these `scopedStyles` (decision-85). */
    scopedStyles?: CompileOptions["scopedStyles"];
  } = {},
): Promise<{ client: Module; server: Module }> {
  const id = counter++;
  const modules: Record<string, Module> = {};
  const extension = options.scopedStyles ? "stsx" : "tsx";
  for (const target of ["client", "server"] as const) {
    const result = compile(source, `/src/case${id}.${extension}`, {
      target,
      styleImport: false,
      sourceMap: false,
      ...(options.hot && target === "client" ? { hot: true } : {}),
      ...(options.strictCsp ? { strictCsp: true } : {}),
      ...(options.scopedStyles ? { scopedStyles: options.scopedStyles } : {}),
    });
    expect(result.diagnostics.filter((d) => d.severity === "error")).toEqual([]);
    let code = result.code;
    for (const [specifier, file] of Object.entries(IMPORTS[target])) {
      code = code.replaceAll(`from "${specifier}"`, `from ${JSON.stringify(join(src, file))}`);
    }
    // Hot cases: a stand-in for Vite's `import.meta.hot` (`globalThis.hot`).
    if (options.hot) code = code.replaceAll("import.meta.hot", "globalThis.hot");
    // Scoped state ids, as @lumiose/vite appends them to modules that client code reaches.
    for (const name of options.states ?? []) code += `\n${name}.$$id = "/src/case#${name}";`;
    const path = join(out, `case${id}-${Date.now()}.${target}.js`);
    writeFileSync(path, code);
    modules[target] = (await import(/* @vite-ignore */ path)) as Module;
  }
  return modules as { client: Module; server: Module };
}

interface Api {
  /** Ids requested through `fetch` (server and client). */
  calls: string[];
  member(id: string): Promise<{ name: string }>;
}

/** Data source used by the cases' async components, through `fetch` like `fetchJSON`. */
const api: Api = {
  calls: [],
  member: (id) => fetch(`/api/member/${id}`).then((response) => response.json()),
};
(globalThis as Record<string, unknown>).api = api;
globalThis.fetch = ((url: string) => {
  const id = url.slice(url.lastIndexOf("/") + 1);
  api.calls.push(id);
  return Promise.resolve({ json: () => Promise.resolve({ name: `name-${id}` }) });
}) as unknown as typeof fetch;

/** Server-renders `islands` (export name → props, strategy load) into the document. */
async function serve(
  server: Module,
  islands: [name: string, props: object, slots?: Record<string, () => unknown>][],
): Promise<void> {
  const html = await renderToString(() =>
    islands.map(([name, props, slots]) =>
      island(`/src/case#${name}`, server[name], props, "load", undefined, slots),
    ),
  );
  document.body.innerHTML = html;
  api.calls = [];
}

/** Hydrates the document's islands from `client` and waits until replayed awaits rendered. */
async function hydrateAll(client: Module): Promise<void> {
  const manifest: Record<string, () => Promise<unknown>> = {};
  for (const name of Object.keys(client)) {
    manifest[`/src/case#${name}`] = () => Promise.resolve(client[name]);
  }
  loadIslands(manifest);
  await settle();
}

async function settle(): Promise<void> {
  for (let i = 0; i < 10; i++) {
    await new Promise((done) => setTimeout(done, 0));
  }
  flush();
}

/** Body HTML without hydration markers and island records, for comparisons. */
function visible(): string {
  return document.body.innerHTML
    .replace(/<script[^>]*>.*?<\/script>/g, "")
    .replace(/<!--.*?-->/g, "");
}

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
  document.body.textContent = "";
});

describe("hydrate", () => {
  it("runs written and spread attachments on the claimed row without writing attach (TASK-568)", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export const log = [];
      export const forwarded = signal(true);
      export const shown = signal(true);
      const observe = (name, el) => {
        log.push([name, el, el.isConnected]);
        return () => log.push(["stop", name]);
      };
      function Row(props) {
        return <li {...props.itemProps?.(0)} data-row={0} attach={[(el) => observe("row", el)]} />;
      }
      export function List() {
        const itemProps = () => forwarded() ? { attach: [(el) => observe("spread", el)] } : {};
        return <ul>{shown() && <Row itemProps={itemProps} />}</ul>;
      }`);
    await serve(server, [["List", {}]]);
    const row = document.querySelector("li")!;
    expect(row.getAttributeNames()).toEqual(["data-row"]);
    expect(server.log).toEqual([]);
    const write = vi.spyOn(row, "setAttribute");
    await hydrateAll(client);
    expect(document.querySelector("li")).toBe(row);
    expect(client.log).toHaveLength(2);
    expect(client.log).toContainEqual(["row", row, true]);
    expect(client.log).toContainEqual(["spread", row, true]);
    client.forwarded.set(false);
    flush();
    expect(client.log.slice(2)).toEqual([["stop", "spread"]]);
    client.shown.set(false);
    flush();
    expect(client.log.slice(3)).toEqual([["stop", "row"]]);
    expect(write).not.toHaveBeenCalledWith("attach", expect.anything());
    expect(warn).not.toHaveBeenCalled();
  });

  it("keeps quoted props live through destructuring and hydration (TASK-691)", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      function Part({ "on:input": onInput, "aria-label": label = "Search", "data-x": x, ...rest }) {
        return <input {...rest} aria-label={label} title={x} on:input={onInput} />;
      }
      export function Search() {
        const label = signal<string | undefined>(undefined);
        return <Part name="query" data-x="Hint" aria-label={label()}
          on:input={(event) => label.set(event.currentTarget.value)} />;
      }`);
    await serve(server, [["Search", {}]]);
    const input = document.querySelector("input")!;
    expect(input.name).toBe("query");
    expect(input.title).toBe("Hint");
    expect(input.hasAttribute("data-x")).toBe(false);
    expect(input.getAttribute("aria-label")).toBe("Search");
    await hydrateAll(client);
    expect(document.querySelector("input")).toBe(input);
    input.value = "Updated";
    input.dispatchEvent(new Event("input"));
    flush();
    expect(input.getAttribute("aria-label")).toBe("Updated");
    expect(warn).not.toHaveBeenCalled();
  });

  it("claims class-scoped elements without a mismatch (decision-85)", async () => {
    const { client, server } = await load(
      `
      import { signal } from "lumiose";
      function Chip(props: { class?: string; label: string }) {
        return <span class={props.class}>{props.label}</span>;
      }
      export function Card() {
        const on = signal(false);
        return (
          <article class="card">
            <button class={{ on: on() }} onClick={() => on.set(!on())}>toggle</button>
            <Chip class="chip" label="chip" />
            <style>.card { padding: 1rem; } .chip { color: teal; }</style>
          </article>
        );
      }`,
      { scopedStyles: { strategy: "class" } },
    );
    await serve(server, [["Card", {}]]);
    const article = document.querySelector("article")!;
    const button = document.querySelector("button")!;
    const scope = [...article.classList].find((name) => name.startsWith("lum-"))!;
    expect(scope).toBeDefined();
    expect(article.getAttribute("class")).toBe(`card ${scope}`);
    expect(button.classList.contains(scope)).toBe(true);
    // Class passthrough: the caller's scope class on the child's element.
    expect(document.querySelector("span")!.getAttribute("class")).toBe(`chip ${scope}`);
    await hydrateAll(client);
    expect(warn.mock.calls.flat().join(" ")).not.toContain("LUM4006");
    expect(document.querySelector("article")).toBe(article);
    expect(document.querySelector("button")).toBe(button);
    button.click();
    flush();
    expect(button.getAttribute("class")).toBe(`${scope} on`);
    button.click();
    flush();
    expect(button.getAttribute("class")).toBe(scope);
    expect(document.querySelector("span")!.classList.contains(scope)).toBe(true);
  });

  it("claims a counter's nodes and makes it interactive", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Counter(props: { start: number }) {
        const count = signal(props.start);
        return <button class={{ hot: count() > 5 }} onClick={() => count.set(count() + 1)}>Clicked {count()} times</button>;
      }`);
    await serve(server, [["Counter", { start: 5 }]]);
    const button = document.querySelector("button")!;
    const text = button.childNodes[2]!;
    expect(text.textContent).toBe("5");
    expect(button.textContent).toBe("Clicked 5 times");
    await hydrateAll(client);
    expect(document.querySelector("button")).toBe(button);
    button.click();
    flush();
    expect(button.textContent).toBe("Clicked 6 times");
    expect(button.childNodes[1]).toBe(text);
    expect(button.className).toBe("hot");
    expect(warn).not.toHaveBeenCalled();
  });

  it("adopts every kind of hole: placeholders, static markers, appends, eager values, text", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Card(props: { n: number }) {
        return <i>card {props.n}</i>;
      }
      export function Markers(props: { a: string; b: string; e: string }) {
        const a = signal(props.a);
        const b = signal(props.b);
        const e = signal(props.e);
        (globalThis as any).set = (v: string) => { a.set(v); b.set(v); e.set(v); };
        return (
          <div>
            <p>before {a()} after</p>
            <p>{a()}{b()}</p>
            <p>{a()} trailing</p>
            <p><br />{a()}<br /></p>
            <p>leading {a()}</p>
            <p><Card n={1} />{b()}<Card n={2} /></p>
            <span>{\`\${e()}\`}</span>
            <p>{a()}</p>
          </div>
        );
      }`);
    await serve(server, [["Markers", { a: "A", b: "B", e: "" }]]);
    const html = visible();
    const div = document.querySelector("div")!;
    const cards = [...document.querySelectorAll("i")];
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(visible()).toBe(html);
    expect(document.querySelector("div")).toBe(div);
    expect([...document.querySelectorAll("i")]).toEqual(cards);
    expect(cards[0]).toBe(document.querySelectorAll("i")[0]);
    (globalThis as any).set("z");
    flush();
    expect(div.textContent).toBe("before z afterzzz trailingzleading zcard 1zcard 2zz");
    expect(document.querySelectorAll("i")[1]).toBe(cards[1]);
  });

  it("claims keyed list rows in place and reconciles them afterwards", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Rows(props: { items: string[] }) {
        const items = signal(props.items);
        (globalThis as any).setItems = (v: string[]) => items.set(v);
        return <ul>{items().map((item) => <li key={item} onClick={() => items.set(items().filter((i) => i !== item))}>{item}</li>)}</ul>;
      }`);
    await serve(server, [["Rows", { items: ["a", "b", "c"] }]]);
    const rows = [...document.querySelectorAll("li")];
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect([...document.querySelectorAll("li")]).toEqual(rows);
    expect(rows.every((row, i) => row === document.querySelectorAll("li")[i])).toBe(true);
    rows[1]!.click();
    flush();
    expect(document.querySelector("ul")!.textContent).toBe("ac");
    (globalThis as any).setItems(["c", "a", "d"]);
    flush();
    expect(document.querySelector("ul")!.textContent).toBe("cad");
    expect(document.querySelectorAll("li")[0]).toBe(rows[2]);
  });

  it("adopts branches and flips them afterwards", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Toggle(props: { on: boolean }) {
        const on = signal(props.on);
        (globalThis as any).toggle = () => on.set(!on());
        return <section>{on() ? <b>yes</b> : <i>no</i>}<p>{on() ? "on" : <em>off</em>}</p></section>;
      }`);
    await serve(server, [["Toggle", { on: true }]]);
    const b = document.querySelector("b")!;
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(document.querySelector("b")).toBe(b);
    (globalThis as any).toggle();
    flush();
    expect(visible()).toBe("<section><i>no</i><p><em>off</em></p></section>");
    (globalThis as any).toggle();
    flush();
    expect(document.querySelector("section")!.textContent).toBe("yeson");
  });

  // Server output for value positions written by hand (`branch()`/`list()` in children, as
  // TASK-50 is to emit), against the compiler's client output (`branchValue`/`listValue`).
  it("adopts parentless branches and lists in component children", async () => {
    const { client } = await load(`
      import { signal } from "lumiose";
      export function Shelf(props: { on: boolean; items: string[] }) {
        const on = signal(props.on);
        const items = signal(props.items);
        (globalThis as any).flip = () => on.set(!on());
        (globalThis as any).setItems = (v: string[]) => items.set(v);
        return (
          <section>
            <Box>{on() ? <u>inner yes</u> : "inner no"}</Box>
            <Box>{items().map((item) => <s key={item}>{item}</s>)}</Box>
          </section>
        );
      }
      function Box(props: { children?: any }) {
        return <div>{props.children}</div>;
      }`);
    const s = await import("../server/index.ts");
    const Box = (props: { children?: unknown }) =>
      s.ssr(["<div>", "</div>"], s.insertText(props.children));
    const Shelf = (props: { on: boolean; items: string[] }) =>
      s.ssr(
        ["<section>", "", "</section>"],
        s.insert(
          s.createComponent(Box, {
            get children() {
              return s.branch(
                props.on,
                () => s.ssr(["<u>inner yes</u>"]),
                () => "inner no",
              );
            },
          }),
        ),
        s.insert(
          s.createComponent(Box, {
            get children() {
              return s.list(props.items, (item: string) =>
                s.ssr(["<s>", "</s>"], s.insertText(item)),
              );
            },
          }),
        ),
      );
    await serve({ Shelf }, [["Shelf", { on: true, items: ["a", "b"] }]]);
    const u = document.querySelector("u")!;
    const rows = [...document.querySelectorAll("s")];
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(document.querySelector("u")).toBe(u);
    expect(rows.every((row, i) => row === document.querySelectorAll("s")[i])).toBe(true);
    (globalThis as any).flip();
    (globalThis as any).setItems(["b", "c"]);
    flush();
    expect(visible()).toBe("<section><div>inner no</div><div><s>b</s><s>c</s></div></section>");
    expect(document.querySelector("s")).toBe(rows[1]);
  });

  it("replays awaits of async components and Suspense content without calling the API", async () => {
    const { client, server } = await load(`
      import { signal, Suspense } from "lumiose";
      export async function Member(props: { id: string }) {
        const m = await (globalThis as any).api.member(props.id);
        return <h3 onClick={() => (globalThis as any).clicked = m.name}>{m.name}</h3>;
      }
      export function Team(props: { ids: string[] }) {
        const ids = signal(props.ids);
        (globalThis as any).setIds = (v: string[]) => ids.set(v);
        return (
          <section>
            <Member id="lead" />
            <Suspense fallback={<p>loading</p>}>
              <Member id={ids()[0]!} />
              <Member id={ids()[1]!} />
            </Suspense>
          </section>
        );
      }`);
    await serve(server, [["Team", { ids: ["a", "b"] }]]);
    const heads = [...document.querySelectorAll("h3")];
    expect(heads.map((h) => h.textContent)).toEqual(["name-lead", "name-a", "name-b"]);
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(api.calls).toEqual([]);
    expect(document.querySelector("p")).toBe(null);
    expect([...document.querySelectorAll("h3")]).toEqual(heads);
    expect(heads.every((h, i) => h === document.querySelectorAll("h3")[i])).toBe(true);
    heads[2]!.click();
    expect((globalThis as any).clicked).toBe("name-b");
    // Replayed runs still track what their await expressions read, and later runs fetch.
    (globalThis as any).setIds(["a", "c"]);
    flush();
    await settle();
    expect(api.calls).toEqual(["a", "c"]);
    expect(document.querySelector("section")!.textContent).toBe("name-leadname-aname-c");
    expect(document.querySelector("p")).toBe(null);
  });

  it("opens an insertText fallback before its value claims, as router outlets do (TASK-144)", async () => {
    // Like lumiose/router: a layout's children getter renders the next level into a range that
    // claims the rest of the enclosing region (mode 3) when it is read.
    const { client, server } = await load(`
      export async function Page(props: { id: string }) {
        const m = await (globalThis as any).api.member(props.id);
        return <article><h1 id="user">{m.name}</h1><button>refresh</button></article>;
      }
      function Inner(props: { children?: any }) {
        return <section><button>users</button><p>param</p>{props.children}</section>;
      }
      function Outer(props: { children?: any }) {
        return <div><nav>nav</nav><p id="url">url</p><main>{props.children}</main></div>;
      }
      const outlet = (render: () => any) => (globalThis as any).outlet(render);
      export function Shell(props: { id: string }) {
        return (
          <Outer>
            {outlet(() => <Inner>{outlet(() => <Page id={props.id} />)}</Inner>)}
          </Outer>
        );
      }`);
    (globalThis as any).outlet = (render: () => unknown) => render();
    await serve(server, [["Shell", { id: "a" }]]);
    const h1 = document.querySelector("h1")!;
    expect(h1.textContent).toBe("name-a");
    const { renderRange } = await import("./insert.ts");
    (globalThis as any).outlet = (render: () => Renderable) => renderRange(render, 3);
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(api.calls).toEqual([]);
    expect(document.querySelector("h1")).toBe(h1);
    expect(visible()).toBe(
      '<div><nav>nav</nav><p id="url">url</p><main><section><button>users</button><p>param</p>' +
        '<article><h1 id="user">name-a</h1><button>refresh</button></article></section></main></div>',
    );
  });

  it("renders a server-rendered ErrorBoundary fallback afresh", async () => {
    const { client, server } = await load(`
      import { ErrorBoundary } from "lumiose";
      function Risky() {
        if (typeof window === "undefined" || (globalThis as any).serverSide) throw new Error("server only failure");
        return <b>ok</b>;
      }
      export function Guarded() {
        return <div><ErrorBoundary fallback={<i>failed</i>}><Risky /></ErrorBoundary></div>;
      }`);
    (globalThis as any).serverSide = true;
    await serve(server, [["Guarded", {}]]);
    (globalThis as any).serverSide = false;
    const div = document.querySelector("div")!;
    expect(div.textContent).toBe("failed");
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(document.querySelector("div")).toBe(div);
    expect(div.textContent).toBe("ok");
  });

  it("adopts inline slots and inserts template slots when the island renders them", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Panel(props: { title: string; children?: any; extra?: any }) {
        const open = signal(false);
        return (
          <article>
            <h2 onClick={() => open.set(!open())}>{props.title}</h2>
            {props.children}
            {open() ? <aside>{props.extra}</aside> : null}
          </article>
        );
      }`);
    const { ssr } = await import("../server/index.ts");
    await serve(server, [
      [
        "Panel",
        { title: "T" },
        { children: () => ssr(["<p>child <b>slot</b></p>"]), extra: () => ssr(["<em>extra</em>"]) },
      ],
    ]);
    expect(document.querySelector("template[data-l-slot=extra]")).not.toBe(null);
    const p = document.querySelector("p")!;
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(document.querySelector("p")).toBe(p);
    expect(document.querySelector("template")).toBe(null);
    document.querySelector("h2")!.click();
    flush();
    expect(document.querySelector("aside")!.innerHTML).toBe("<em>extra</em>");
    expect(visible()).toBe(
      "<article><h2>T</h2><p>child <b>slot</b></p><aside><em>extra</em></aside></article>",
    );
  });

  it("moves no server node while it adopts slots, blocks and text (TASK-152)", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Card(props: { n: number }) {
        return <i>card {props.n}</i>;
      }
      export function Page(props: { title: string; children?: any }) {
        const count = signal(0);
        (globalThis as any).bump = () => count.set(count() + 1);
        return (
          <main>
            <h1>{props.title}</h1>
            {props.children}
            <p><Card n={1} />{count()}<Card n={2} /></p>
            <footer>{count()} selected</footer>
          </main>
        );
      }`);
    const { ssr } = await import("../server/index.ts");
    await serve(server, [
      ["Page", { title: "T" }, { children: () => ssr(["<table><tr><td>row</td></tr></table>"]) }],
    ]);
    const table = document.querySelector("table")!;
    const cards = [...document.querySelectorAll("i")];
    const moved: string[] = [];
    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of [...record.removedNodes, ...record.addedNodes]) {
          // Marker comments go and range markers (empty texts) come; content stays put.
          const marker = node.nodeType === 8 || (node.nodeType === 3 && node.textContent === "");
          if (!marker) moved.push(`${node.nodeName} ${node.textContent}`);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    await hydrateAll(client);
    observer.disconnect();
    expect(warn).not.toHaveBeenCalled();
    expect(moved).toEqual([]);
    expect(document.querySelector("table")).toBe(table);
    expect([...document.querySelectorAll("i")]).toEqual(cards);
    (globalThis as any).bump();
    flush();
    expect(visible()).toBe(
      "<main><h1>T</h1><table><tbody><tr><td>row</td></tr></tbody></table><p><i>card 1</i>1<i>card 2</i></p><footer>1 selected</footer></main>",
    );
  });

  it("keeps the focus of an input that sits after a block and inside a slot (TASK-173)", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Form(props: { children?: any }) {
        const n = signal(1);
        return <form><b>{n()}</b>{props.children}<input id="own" /></form>;
      }`);
    const { ssr } = await import("../server/index.ts");
    await serve(server, [["Form", {}, { children: () => ssr(['<input id="slotted">']) }]]);
    for (const id of ["own", "slotted"]) {
      const input = document.getElementById(id) as HTMLInputElement;
      input.focus();
      expect(document.activeElement).toBe(input);
    }
    (document.getElementById("own") as HTMLInputElement).focus();
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(document.getElementById("own"));
  });

  it("keeps hot-registered components hydrating in place, then re-renders an edited one (TASK-146)", async () => {
    const hot = { data: {} as Record<string, unknown>, invalidate: vi.fn(), accept: vi.fn() };
    (globalThis as Record<string, unknown>).hot = hot;
    const source = (label: string) => `
      import { signal } from "lumiose";
      async function Member(props: { id: string }) {
        const member = await api.member(props.id);
        return <li>{member.name}</li>;
      }
      export function Badge(props: { n: number }) {
        return <b>${label} {props.n}</b>;
      }
      export function Team(props: { ids: string[] }) {
        const picked = signal(0);
        (globalThis as any).pick = () => picked.set(picked() + 1);
        return (
          <section>
            <Badge n={1} />
            <ul>{props.ids.map((id) => <Member id={id} />)}</ul>
            <p>{picked()}</p>
          </section>
        );
      }`;
    try {
      const { client, server } = await load(source("v1"), { hot: true });
      await serve(server, [["Team", { ids: ["a", "b"] }]]);
      const section = document.querySelector("section")!;
      const items = [...document.querySelectorAll("li")];
      await hydrateAll(client);
      // Claimed in place, with the recorded awaits replayed (no refetch, no LUM4006).
      expect(warn).not.toHaveBeenCalled();
      expect(api.calls).toEqual([]);
      expect(document.querySelector("section")).toBe(section);
      expect([...document.querySelectorAll("li")]).toEqual(items);
      (globalThis as any).pick();
      flush();
      expect(section.querySelector("p")!.textContent).toBe("1");

      // An edit to Badge: only its instance re-renders; Team keeps its DOM and state.
      await load(source("v2"), { hot: true });
      flush();
      expect(hot.invalidate).not.toHaveBeenCalled();
      expect(section.querySelector("b")!.textContent).toBe("v2 1");
      expect(document.querySelector("section")).toBe(section);
      expect([...document.querySelectorAll("li")]).toEqual(items);
      expect(section.querySelector("p")!.textContent).toBe("1");
    } finally {
      delete (globalThis as Record<string, unknown>).hot;
    }
  });

  it("falls back to a client render on a mismatch, still replaying awaits (LUM4006)", async () => {
    const { client, server } = await load(`
      export async function Profile(props: { id: string }) {
        const m = await (globalThis as any).api.member(props.id);
        return typeof window === "undefined" || (globalThis as any).serverSide ? <p>{m.name}</p> : <div>{m.name}</div>;
      }
      export function Page() {
        return <main><Profile id="x" /></main>;
      }`);
    (globalThis as any).serverSide = true;
    await serve(server, [["Page", {}]]);
    (globalThis as any).serverSide = false;
    const main = document.querySelector("main")!;
    await hydrateAll(client);
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("LUM4006: hydration mismatch in island Page"),
    );
    expect(api.calls).toEqual([]);
    expect(document.querySelector("main")).not.toBe(main);
    expect(visible()).toBe("<main><div>name-x</div></main>");
  });

  it("detects a branch that renders the other side than the server", async () => {
    const { client, server } = await load(`
      export function Side() {
        return <div>{(globalThis as any).serverSide ? <b>x</b> : <b>y</b>}</div>;
      }`);
    (globalThis as any).serverSide = true;
    await serve(server, [["Side", {}]]);
    (globalThis as any).serverSide = false;
    await hydrateAll(client);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("LUM4006"));
    expect(visible()).toBe("<div><b>y</b></div>");
  });

  it("gives an island the same context on both sides: not the page's, its own (TASK-194)", async () => {
    const { client, server } = await load(`
      import { createContext, signal, useContext } from "lumiose";
      export const Theme = createContext("default");
      function Label() {
        return <i>{useContext(Theme)}</i>;
      }
      export function Themed() {
        const own = useContext(Theme);
        const count = signal(0);
        return (
          <Theme value="island">
            <button onClick={() => count.set(count() + 1)}>{own} <Label /> {count()}</button>
          </Theme>
        );
      }`);
    document.body.innerHTML = await renderToString(() =>
      createComponent(server.Theme, {
        value: "page",
        get children() {
          return island("/src/case#Themed", server.Themed, {}, "load");
        },
      }),
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("LUM4010: island Themed"));
    const button = document.querySelector("button")!;
    expect(button.textContent).toBe("default island 0");
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("LUM4006"));
    expect(document.querySelector("button")).toBe(button);
    button.click();
    flush();
    expect(button.textContent).toBe("default island 1");
  });

  it("hydrates <Ctx value> providers: nested, shadowed, around conditional and list content", async () => {
    const { client, server } = await load(`
      import { createContext, signal, useContext } from "lumiose";
      const Theme = createContext("default");
      const Size = createContext(0);
      function Label(props: { n?: number }) {
        return <i>{useContext(Theme)}:{useContext(Size)}{props.n}</i>;
      }
      function Section(props: { children?: unknown }) {
        return <Theme value="inner">{props.children}</Theme>;
      }
      export function App() {
        const open = signal(true);
        const items = signal([1, 2]);
        return (
          <div onClick={() => (open.set(!open()), items.set([...items(), items().length + 1]))}>
            <Theme value="outer">
              <Size value={2}>
                <Label />
                {open() ? <Label /> : <b>closed</b>}
                <Section>
                  <Label />
                  {items().map((n) => <Label n={n} />)}
                </Section>
              </Size>
            </Theme>
            <Label />
          </div>
        );
      }`);
    await serve(server, [["App", {}]]);
    const expected =
      "<div><i>outer:2</i><i>outer:2</i><i>inner:2</i><i>inner:21</i><i>inner:22</i><i>default:0</i></div>";
    expect(visible()).toBe(expected);
    const first = document.querySelector("i")!;
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("LUM4006"));
    expect(visible()).toBe(expected);
    expect(document.querySelector("i")).toBe(first);
    document.querySelector("div")!.click();
    flush();
    expect(visible()).toBe(
      "<div><i>outer:2</i><b>closed</b><i>inner:2</i><i>inner:21</i><i>inner:22</i><i>inner:23</i><i>default:0</i></div>",
    );
  });
});

/** Hydrates `names` from one compiled source; checks every server element kept its identity. */
async function hydrateInPlace(source: string, names: string[]): Promise<Module> {
  const { client, server } = await load(source);
  await serve(
    server,
    names.map((name) => [name, {}]),
  );
  const before = [...document.body.querySelectorAll("*")];
  const html = visible();
  await hydrateAll(client);
  expect(warn).not.toHaveBeenCalled();
  expect(visible()).toBe(html);
  const after = [...document.body.querySelectorAll("*")];
  expect(after.length).toBe(before.length);
  expect(after.every((el, i) => el === before[i])).toBe(true);
  return client;
}

// Arrays of renderables (fragments, component children) are created in document order, and
// their dynamic items are `insertValue` ranges that claim the server's `insert` blocks.
describe("hydrate: arrays of renderables (TASK-234)", () => {
  it("claims inserts before a static element in a conditional fragment (the TASK-218 repro)", async () => {
    await hydrateInPlace(
      `
      import { signal } from "lumiose";
      const show = signal(true);
      function item(name: string) {
        return <span class="item">{name}</span>;
      }
      export function Panel() {
        (globalThis as any).show = show;
        return <div class="panel">{show() ? <>{item("a")}{item("b")}<label>static</label></> : null}</div>;
      }`,
      ["Panel"],
    );
    const show = (globalThis as any).show;
    show.set(false);
    flush();
    expect(visible()).toBe('<div class="panel"></div>');
    show.set(true);
    flush();
    expect(visible()).toBe(
      '<div class="panel"><span class="item">a</span><span class="item">b</span><label>static</label></div>',
    );
  });

  it("claims inserts after static elements, nested fragments and interleaved components", async () => {
    await hydrateInPlace(
      `
      import { signal } from "lumiose";
      const show = signal(true);
      function item(name: string) {
        return <span>{name}</span>;
      }
      function Card() {
        return <article>card</article>;
      }
      export function After() {
        return <div>{show() ? <><label>static</label>{item("a")}{item("b")}</> : null}</div>;
      }
      export function Nested() {
        return <div>{show() ? <>{item("a")}<><b>inner</b>{item("b")}</><i>after</i></> : null}</div>;
      }
      export function Interleaved() {
        return <><h1>Title</h1>{item("a")}<Card /><p>middle</p>{item("b")}<footer>end</footer></>;
      }`,
      ["After", "Nested", "Interleaved"],
    );
  });

  it("claims a list and text with inserts in a conditional fragment, then updates them", async () => {
    await hydrateInPlace(
      `
      import { signal } from "lumiose";
      const items = signal(["x", "y"]);
      const name = signal("Ada");
      function Card(props: { children?: any }) {
        return <p>{props.children}</p>;
      }
      export function List() {
        Object.assign(globalThis as any, { items, name });
        return <ul>{items().length > 0 ? <>{items().map((x) => <li>{x}</li>)}<li>last</li></> : null}</ul>;
      }
      export function Text() {
        return <div>{name() ? <>Hello {name()}, you have <b>mail</b><em>!</em></> : null}</div>;
      }
      export function Children() {
        return <Card>Footer {name()}</Card>;
      }`,
      ["List", "Text", "Children"],
    );
    const lis = [...document.querySelectorAll("li")];
    const { items, name } = globalThis as any;
    items.set(["y", "z"]);
    name.set("Grace");
    flush();
    expect(visible()).toBe(
      "<ul><li>y</li><li>z</li><li>last</li></ul>" +
        "<div>Hello Grace, you have <b>mail</b><em>!</em></div>" +
        "<p>Footer Grace</p>",
    );
    expect(document.querySelector("li:last-child")).toBe(lis[2]);
  });
});

const request = (user: string) => ({ ctx: { locals: { user } } }) as unknown as RequestScope;

describe("scoped state (TASK-193)", () => {
  // Server-only reads in the factory: the browser gets the server's values from the payload.
  const SESSION = `
    import { computed, defineState, locals, signal, store } from "lumiose";
    export const session = defineState(() => {
      const user = signal((globalThis as any).serverSide ? locals().user : "nobody");
      const cart = store({ items: (globalThis as any).serverSide ? ["book"] : [] as string[] });
      return {
        user,
        cart,
        count: computed(() => cart.items.length),
        add: (item: string) => cart.items.push(item),
      };
    });`;

  afterEach(() => {
    (globalThis as any).serverSide = false;
    resetStates(); // what the Vitest setup of @lumiose/vite does between tests
  });

  it("restores server values before islands hydrate, one instance shared by every island", async () => {
    const { client, server } = await load(
      `${SESSION}
      export function Add() {
        const { add, user } = session();
        return <button onClick={() => add("pen")}>{user()} adds</button>;
      }
      export function Count() {
        const s = session();
        return <p>{s.user()}: {s.count()} ({s.cart.items.join(",")})</p>;
      }`,
      { states: ["session"] },
    );
    (globalThis as any).serverSide = true;
    document.body.innerHTML = await runInRequestScope(request("ada"), () =>
      renderToString(() => [
        island("/src/case#Add", server.Add, {}, "load"),
        island("/src/case#Count", server.Count, {}, "load"),
      ]),
    );
    (globalThis as any).serverSide = false;
    expect(visible()).toBe("<button>ada adds</button><p>ada: 1 (book)</p>");
    const p = document.querySelector("p")!;
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(document.querySelector("p")).toBe(p);
    expect(client.session().user()).toBe("ada");
    document.querySelector("button")!.click();
    flush();
    expect(visible()).toBe("<button>ada adds</button><p>ada: 2 (book,pen)</p>");
  });

  it("sends a state first used in a streamed boundary with its chunk, before its island hydrates", async () => {
    const { client, server } = await load(
      `${SESSION}
      import { Suspense } from "lumiose";
      export async function Slow() {
        await (globalThis as any).api.slow("x");
        return <h3>{session().user()} has {session().count()}</h3>;
      }
      export function Feed() {
        return <section><Suspense fallback={<p>loading</p>}><Slow /></Suspense></section>;
      }
      export function Clock() {
        return <time>now</time>;
      }`,
      { states: ["session"] },
    );
    const slow = deferred<void>();
    (api as unknown as Record<string, unknown>).slow = () => slow.promise;
    (globalThis as any).serverSide = true;
    const shell = await runInRequestScope(request("bob"), () =>
      renderToStream(() => [
        island("/src/case#Clock", server.Clock, {}, "load"),
        island("/src/case#Feed", server.Feed, {}, "load"),
      ]),
    );
    expect(shell.body).not.toContain("data-l-payload");
    document.body.innerHTML = shell.body;
    const scan = loadIslands({
      "/src/case#Clock": () => Promise.resolve(client.Clock),
      "/src/case#Feed": () => Promise.resolve(client.Feed),
    });
    await settle();
    slow.resolve();
    const reader = shell.stream!.getReader();
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      expect(chunk.value).toMatch(/data-l-payload>.*data-l-islands>/);
      appendChunk(chunk.value);
    }
    (globalThis as any).serverSide = false;
    const h3 = document.querySelector("h3")!;
    expect(h3.textContent).toBe("bob has 1");
    scan();
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(document.querySelector("h3")).toBe(h3);
    expect(client.session().cart.items).toEqual(["book"]);
  });

  it("writes values that arrive after the state was created into it", async () => {
    const { client } = await load(SESSION, { states: ["session"] });
    const instance = client.session();
    expect(instance.user()).toBe("nobody");
    document.body.innerHTML = `<script type="application/json" data-l-payload>${JSON.stringify({
      s: { "/src/case#session": { user: "eve", cart: { items: ["map"] } } },
    })}</script>`;
    loadIslands({});
    expect(client.session()).toBe(instance);
    expect([instance.user(), instance.count()]).toEqual(["eve", 1]);
  });
});

describe("hydrate: the async cache (TASK-195)", () => {
  let requests: string[];
  let served: number;
  const realFetch = globalThis.fetch;
  beforeEach(() => {
    resetStates(); // a fresh browser cache
    requests = [];
    served = 0;
    globalThis.fetch = (async (req: Request) => {
      requests.push(req.url);
      const n = ++served;
      return new Response(JSON.stringify({ title: `${req.url.split("/").pop()} v${n}` }), {
        headers: { "content-type": "application/json" },
      });
    }) as typeof fetch;
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  const BOOK = `
    import { fetchJSON } from "lumiose";
    export async function Book(props: { id: string }) {
      const book = await fetchJSON<{ title: string }>(\`https://api.test/books/\${props.id}\`);
      return <h3>{book.title}</h3>;
    }`;

  it("sends an entry islands awaited once; islands hydrate from it without fetching", async () => {
    const { client, server } = await load(BOOK);
    const html = await renderToString(() => [
      island("/src/case#Book", server.Book, { id: "1" }, "load"),
      island("/src/case#Book", server.Book, { id: "1" }, "load"),
    ]);
    // One request on the server, one payload entry, markers instead of await records.
    expect(requests).toEqual(["https://api.test/books/1"]);
    expect(html.match(/1 v1/g)).toHaveLength(3); // two headings, one payload entry
    expect(html).toContain('"awaits":{"c:0:0:0":1}');
    document.body.innerHTML = html;
    const heads = [...document.querySelectorAll("h3")];
    requests = [];
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(requests).toEqual([]);
    expect([...document.querySelectorAll("h3")]).toEqual(heads);
    // Both islands awaited the entry: invalidating its URL refetches once and re-runs both.
    const { invalidate } = await import("../app/actions/client.ts");
    await invalidate("https://api.test/books/1");
    await settle();
    expect(requests).toEqual(["https://api.test/books/1"]);
    expect(heads.map((h) => h.isConnected)).toEqual([false, false]);
    expect([...document.querySelectorAll("h3")].map((h) => h.textContent)).toEqual([
      "1 v2",
      "1 v2",
    ]);
  });
});

/** Appends a streamed chunk to the body and runs its inline scripts (`$swap`). */
function appendChunk(html: string): void {
  const before = document.body.lastChild;
  document.body.insertAdjacentHTML("beforeend", html);
  for (let node = before?.nextSibling ?? document.body.firstChild; node; node = node.nextSibling) {
    if (node.nodeName === "SCRIPT" && !(node as Element).hasAttribute("type")) {
      // oxlint-disable-next-line no-eval -- the server's own `$swap` scripts, as a browser runs them
      (0, eval)(node.textContent!);
    }
  }
}

function deferred<T>(): { promise: Promise<T>; resolve: (value: T) => void } {
  let settled!: (value: T) => void;
  const promise = new Promise<T>((done) => (settled = done));
  return { promise, resolve: settled };
}

/** An island with a file input, a text input and a button that log their events (TASK-534). */
const UPLOAD = `
  export function Upload() {
    const log = (globalThis as any).uploadLog as string[];
    return (
      <form>
        <input type="file" onInput={(e) => log.push(\`file:\${e.currentTarget.files[0].name}\`)} />
        <input onInput={(e) => log.push(\`title:\${e.currentTarget.value}\`)} />
        <button type="button" onClick={() => log.push("click")}>ok</button>
      </form>
    );
  }`;

/** Picks two files, types a title and clicks in `UPLOAD`, before the island hydrates. */
function interact(): void {
  const [file, title] = document.querySelectorAll("input");
  for (const name of ["a.png", "b.png"]) {
    file!.files = [new File(["x"], name)] as unknown as FileList;
    file!.dispatchEvent(new Event("input", { bubbles: true }));
  }
  title!.value = "t";
  title!.dispatchEvent(new Event("input", { bubbles: true }));
  document.querySelector("button")!.click();
}

describe("island loader", () => {
  it("waits for streamed Suspense content and its appended await records", async () => {
    const { client, server } = await load(`
      import { Suspense } from "lumiose";
      export async function Slow(props: { id: string }) {
        const m = await (globalThis as any).api.slow(props.id);
        return <h3 onClick={() => (globalThis as any).clicked = m.name}>{m.name}</h3>;
      }
      export async function Fast(props: { id: string }) {
        const m = await (globalThis as any).api.member(props.id);
        return <h4>{m.name}</h4>;
      }
      export function Feed() {
        return (
          <section>
            <Fast id="f" />
            <Suspense fallback={<p>loading</p>}><Slow id="s" /></Suspense>
          </section>
        );
      }`);
    const slow = deferred<{ name: string }>();
    (api as unknown as Record<string, unknown>).slow = (id: string) =>
      fetch(`/api/slow/${id}`).then(() => slow.promise);
    const shell = await renderToStream(() => island("/src/case#Feed", server.Feed, {}, "load"));
    document.body.innerHTML = shell.body;
    expect(document.querySelector("p")!.textContent).toBe("loading");
    const scan = loadIslands({ "/src/case#Feed": () => Promise.resolve(client.Feed) });
    await settle();
    // Still the server's fallback: the island waits for its streamed content.
    expect(document.querySelector("p")).not.toBe(null);
    slow.resolve({ name: "slow-s" });
    const reader = shell.stream!.getReader();
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      appendChunk(chunk.value);
    }
    expect(document.querySelector("p")).toBe(null);
    const h3 = document.querySelector("h3")!;
    api.calls = [];
    scan();
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(api.calls).toEqual([]);
    expect(document.querySelector("h3")).toBe(h3);
    h3.click();
    expect((globalThis as any).clicked).toBe("slow-s");
  });

  it("also waits where `<?start>` parses as a processing instruction (native patching)", async () => {
    const { client, server } = await load(`
      import { Suspense } from "lumiose";
      export async function Slow(props: { id: string }) {
        const m = await (globalThis as any).api.slow(props.id);
        return <h3>{m.name}</h3>;
      }
      export function Feed() {
        return <section><Suspense fallback={<p>loading</p>}><Slow id="s" /></Suspense></section>;
      }`);
    const slow = deferred<{ name: string }>();
    (api as unknown as Record<string, unknown>).slow = (id: string) =>
      fetch(`/api/slow/${id}`).then(() => slow.promise);
    const shell = await renderToStream(() => island("/src/case#Feed", server.Feed, {}, "load"));
    document.body.innerHTML = shell.body;
    // As Chromium parses them: `<?start name="lb0">` → instruction `start`, data `name="lb0"`.
    const walker = document.createTreeWalker(document.body, 128);
    const placeholders: Comment[] = [];
    for (let c = walker.nextNode(); c !== null; c = walker.nextNode()) {
      if ((c as Comment).data.startsWith("?")) placeholders.push(c as Comment);
    }
    expect(placeholders.length).toBe(2);
    for (const c of placeholders) {
      const [, target, data] = /^\?(\w+) ?(.*)$/.exec(c.data)!;
      c.replaceWith(document.createProcessingInstruction(target!, data!));
    }
    const scan = loadIslands({ "/src/case#Feed": () => Promise.resolve(client.Feed) });
    api.calls = [];
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(api.calls).toEqual([]);
    expect(document.querySelector("p")!.textContent).toBe("loading");

    // The browser patches `<template for>` itself; `$swap` then finds no template.
    slow.resolve({ name: "slow-s" });
    const reader = shell.stream!.getReader();
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      document.body.insertAdjacentHTML("beforeend", chunk.value);
      for (const template of document.querySelectorAll<HTMLTemplateElement>("template[for]")) {
        const all = document.createTreeWalker(document.body, 64);
        let start = all.nextNode() as ProcessingInstruction;
        while (start.data !== `name="${template.getAttribute("for")}"`) {
          start = all.nextNode() as ProcessingInstruction;
        }
        while ((start.nextSibling as ProcessingInstruction).target !== "end") {
          start.nextSibling!.remove();
        }
        start.nextSibling!.remove();
        start.replaceWith(template.content);
        template.remove();
      }
    }
    const h3 = document.querySelector("h3")!;
    expect(h3.textContent).toBe("slow-s");
    scan();
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(api.calls).toEqual([]);
    expect(document.querySelector("h3")).toBe(h3);
  });

  it("replays clicks and input made before the island hydrated", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Form() {
        const count = signal(0);
        const name = signal("");
        return (
          <div>
            <button onClick={() => count.set(count() + 1)}>{count()}</button>
            <input value={name()} onInput={(e) => name.set(e.currentTarget.value)} />
            <output>{name()}</output>
          </div>
        );
      }`);
    await serve(server, [["Form", {}]]);
    const module = deferred<unknown>();
    loadIslands({ "/src/case#Form": () => module.promise });
    await settle();
    const button = document.querySelector("button")!;
    const input = document.querySelector("input")!;
    let defaultPrevented = false;
    button.addEventListener("click", (e) => (defaultPrevented = e.defaultPrevented));
    button.click();
    button.click();
    input.value = "typed";
    input.dispatchEvent(new Event("input", { bubbles: true }));
    expect(button.textContent).toBe("0");
    module.resolve(client.Form);
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(document.querySelector("button")).toBe(button);
    expect(button.textContent).toBe("2");
    expect(input.value).toBe("typed");
    expect(document.querySelector("output")!.textContent).toBe("typed");
    expect(defaultPrevented).toBe(false);
  });

  it("dispatches events that arrive before the replay after the held ones, in order (TASK-508)", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Keys() {
        const count = signal(0);
        const log = (globalThis as any).keysLog as string[];
        return (
          <button
            onClick={() => { log.push("click"); count.set(count() + 1); }}
            onKeyDown={(e) => log.push(\`\${e.key}:\${count()}\`)}
          >{count()}</button>
        );
      }`);
    await serve(server, [["Keys", {}]]);
    const log: string[] = [];
    (globalThis as Record<string, unknown>).keysLog = log;
    const module = deferred<unknown>();
    loadIslands({ "/src/case#Keys": () => module.promise });
    await settle();
    const button = document.querySelector("button")!;
    const key = (name: string) =>
      button.dispatchEvent(new KeyboardEvent("keydown", { key: name, bubbles: true }));
    // Held while the module loads: the click starts hydration, then a key.
    button.click();
    key("a");
    // The loader hydrated the island in its own callback on the module, registered first; this
    // one runs right after it, before the held events are replayed (a task later).
    void module.promise.then(() => {
      expect(button.textContent).toBe("0");
      key("F6");
    });
    module.resolve(client.Keys);
    await settle();
    expect(warn).not.toHaveBeenCalled();
    expect(log).toEqual(["click", "a:1", "F6:1"]);
    expect(button.textContent).toBe("1");
    // Hydrated and replayed: events reach the island directly again.
    key("b");
    expect(log.at(-1)).toBe("b:1");
    delete (globalThis as Record<string, unknown>).keysLog;
  });

  it("dispatches the held events after one that cannot run again, and reports it (TASK-534)", async () => {
    const { client, server } = await load(UPLOAD);
    await serve(server, [["Upload", {}]]);
    const log: string[] = [];
    (globalThis as Record<string, unknown>).uploadLog = log;
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const module = deferred<unknown>();
    loadIslands({ "/src/case#Upload": () => module.promise });
    await settle();
    interact();
    module.resolve(client.Upload);
    await settle();
    // The first file's value cannot be restored (the input holds the second one): that event is
    // reported, and the others run in order. The second file's value is unchanged, so not set.
    expect(log).toEqual(["file:b.png", "title:t", "click"]);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Lumiose: hydrate error in island /src/case#Upload",
      expect.objectContaining({ name: "InvalidStateError" }),
    );
    error.mockRestore();
    delete (globalThis as Record<string, unknown>).uploadLog;
  });

  it("loads a failed island again after a held event that cannot run again (TASK-534)", async () => {
    const { client, server } = await load(UPLOAD);
    await serve(server, [["Upload", {}]]);
    const log: string[] = [];
    (globalThis as Record<string, unknown>).uploadLog = log;
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const failed = new TypeError("Failed to fetch dynamically imported module");
    let reject!: (error: unknown) => void;
    const chunk = new Promise((_, no) => (reject = no));
    let loads = 0;
    loadIslands({
      "/src/case#Upload": () => (++loads === 1 ? chunk : Promise.resolve(client.Upload)),
    });
    await settle();
    interact();
    reject(failed);
    await settle();
    // Reported with the chunk's error; the island is armed again, so a click loads it.
    expect(error).toHaveBeenCalledTimes(2);
    expect(error).toHaveBeenLastCalledWith(
      "Lumiose: hydrate error in island /src/case#Upload",
      expect.objectContaining({ name: "InvalidStateError" }),
    );
    document.querySelector("button")!.click();
    await settle();
    expect(loads).toBe(2);
    expect(log).toEqual(["click"]);
    error.mockRestore();
    delete (globalThis as Record<string, unknown>).uploadLog;
  });

  it("reports an island whose chunk fails to load and loads it on the next interaction (TASK-305)", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Counter() {
        const count = signal(0);
        return <button onClick={() => count.set(count() + 1)}>{count()}</button>;
      }`);
    await serve(server, [["Counter", {}]]);
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const failed = new TypeError("Failed to fetch dynamically imported module");
    let reject!: (error: unknown) => void;
    const chunk = new Promise((_, no) => (reject = no));
    let loads = 0;
    loadIslands({
      "/src/case#Counter": () => (++loads === 1 ? chunk : Promise.resolve(client.Counter)),
    });
    await settle();
    const button = document.querySelector("button")!;
    const seen: boolean[] = [];
    button.addEventListener("click", (e) => seen.push(e.defaultPrevented));
    button.click();
    expect(seen).toEqual([]);
    reject(failed);
    await settle();
    expect(error).toHaveBeenCalledWith(
      "Lumiose: hydrate error in island /src/case#Counter",
      failed,
    );
    // The caught click is dispatched again, unintercepted, so its default action runs.
    expect(seen).toEqual([false]);
    expect(button.textContent).toBe("0");
    button.click();
    await settle();
    expect(loads).toBe(2);
    expect(document.querySelector("button")).toBe(button);
    expect(button.textContent).toBe("1");
    expect(seen).toEqual([false, false]);
    error.mockRestore();
  });

  it("reports a hydration that throws and leaves the island's server HTML (TASK-305)", async () => {
    const { client, server } = await load(`
      function check(): boolean {
        const boom = (globalThis as any).boom;
        if (boom) throw boom;
        return true;
      }
      export function Card(props: { open: boolean }) {
        return (
          <section>
            <p class={check() ? "checked" : ""}>card</p>
            {props.open && <i>open</i>}
            <button>ok</button>
          </section>
        );
      }`);
    await serve(server, [["Card", { open: true }]]);
    const html = visible();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const boom = new Error("boom");
    const module = deferred<unknown>();
    loadIslands({ "/src/case#Card": () => module.promise });
    await settle();
    const button = document.querySelector("button")!;
    const seen: boolean[] = [];
    button.addEventListener("click", (e) => seen.push(e.defaultPrevented));
    button.click();
    (globalThis as Record<string, unknown>).boom = boom;
    try {
      module.resolve(client.Card);
      await settle();
    } finally {
      delete (globalThis as Record<string, unknown>).boom;
    }
    expect(error).toHaveBeenCalledWith("Lumiose: hydrate error in island /src/case#Card", boom);
    expect(seen).toEqual([false]);
    // Not held back anymore: the island is server HTML, with the DOM's own links.
    button.click();
    expect(seen).toEqual([false, false]);
    expect(visible()).toBe(html);
    const section = document.querySelector("section")!;
    expect(Object.hasOwn(section.querySelector("p")!, "nextSibling")).toBe(false);
    error.mockRestore();
  });
});

describe("custom elements (TASK-326)", () => {
  it("renders attributes on the server; hydration sets properties and listens to events", async () => {
    class HydrateStars extends HTMLElement {
      items: unknown;
    }
    if (!customElements.get("hydrate-stars")) customElements.define("hydrate-stars", HydrateStars);
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Review() {
        const picks = signal(0);
        return (
          <div>
            <hydrate-stars max={5} items={["a", "b"]} on:pick={() => picks.set(picks() + 1)} />
            <output>{picks()}</output>
          </div>
        );
      }`);
    await serve(server, [["Review", {}]]);
    const el = document.querySelector("hydrate-stars") as HydrateStars;
    expect(el.getAttribute("max")).toBe("5");
    // Arrays and objects are not attributes: the server leaves them out (TASK-337).
    expect(el.hasAttribute("items")).toBe(false);
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(document.querySelector("hydrate-stars")).toBe(el);
    expect(el.items).toEqual(["a", "b"]);
    el.dispatchEvent(new CustomEvent("pick"));
    flush();
    expect(document.querySelector("output")!.textContent).toBe("1");
  });
});

describe("fresh islands", () => {
  it("renders a component marked $$fresh on the client, replacing the server's nodes (TASK-231)", async () => {
    document.body.innerHTML = await renderToString(() =>
      island("/src/case#Root", () => "<h1>404</h1>", { status: 404 }, "load"),
    );
    const Root = Object.assign(
      () => {
        const h1 = document.createElement("h1");
        h1.textContent = "page";
        return h1;
      },
      { $$fresh: true as const },
    );
    loadIslands({ "/src/case#Root": () => Promise.resolve(Root) });
    await settle();
    expect(visible()).toBe("<h1>page</h1>");
    expect(warn).not.toHaveBeenCalled();
  });
});

// Component children whose first item is a component, then a different element (TASK-403).
describe("hydrate: component children that start with a component (TASK-403)", () => {
  it("claims a component, then a namespaced component, inside a component's children", async () => {
    const hot = { data: {} as Record<string, unknown>, invalidate: vi.fn(), accept: vi.fn() };
    (globalThis as Record<string, unknown>).hot = hot;
    const { client, server } = await load(
      `
      function B() {
        return <b>c</b>;
      }
      const NS = { P: () => <p>x</p> };
      function Wrap(props: { children?: any }) {
        return <section>{props.children}</section>;
      }
      export function Repro() {
        return <Wrap><B /><NS.P /></Wrap>;
      }`,
      { hot: true },
    );
    try {
      await serve(server, [["Repro", {}]]);
      const html = visible();
      await hydrateAll(client);
      expect(warn).not.toHaveBeenCalled();
      expect(visible()).toBe(html);
    } finally {
      delete (globalThis as Record<string, unknown>).hot;
    }
  });
});

// `<progress>` and `<meter>` throw on a non-finite `value` (TASK-407).
describe("hydrate: a progress value that switches to undefined (TASK-407)", () => {
  it("removes the attribute instead of writing undefined, and writes numbers again", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export function Upload() {
        const done = signal<number | undefined>(undefined);
        return (
          <div>
            <progress value={done()} max={1} />
            <meter value={done()} />
            <button type="button" onClick={() => done.set(done() === undefined ? 0.5 : undefined)}>toggle</button>
          </div>
        );
      }`);
    await serve(server, [["Upload", {}]]);
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    const progress = document.querySelector("progress")!;
    const meter = document.querySelector("meter")!;
    const button = document.querySelector("button")!;
    expect(progress.hasAttribute("value")).toBe(false);
    button.click();
    flush();
    expect(progress.value).toBe(0.5);
    expect(meter.value).toBe(0.5);
    button.click();
    flush();
    expect(progress.hasAttribute("value")).toBe(false);
    expect(meter.hasAttribute("value")).toBe(false);
    button.click();
    flush();
    expect(progress.value).toBe(0.5);
  });
});

// A list row's comparison with a selected value is hoisted into a selector at the component's top;
// in a branch that never runs, its source must not be evaluated (TASK-402).
describe("hydrate: a selector in a branch that never runs (TASK-402)", () => {
  it("renders and hydrates without evaluating the comparison", async () => {
    const { client, server } = await load(`
      function boom(): { id: string } {
        throw new Error("boom");
      }
      export function Mapped(props: { on: boolean }) {
        return (
          <div>
            {["a"].map((id) => (props.on ? <p>{id === boom().id ? <b /> : <i />}</p> : <span>{id}</span>))}
          </div>
        );
      }`);
    await serve(server, [["Mapped", { on: false }]]);
    const html = visible();
    expect(html).toContain("<span>a</span>");
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(visible()).toBe(html);
  });
});

// A component that returns `<>{fn(value())}</>` among the children of another component: its
// element is claimed when the component is created, before the siblings after it, in dev (hot
// wrappers) as in a build; an update re-renders only that element (TASK-415).
describe("hydrate: a component that returns a single dynamic item (TASK-415)", () => {
  it.each([false, true])(
    "claims its element in order and updates it alone (hot: %s)",
    async (hot) => {
      if (hot) {
        (globalThis as Record<string, unknown>).hot = {
          data: {},
          invalidate: vi.fn(),
          accept: vi.fn(),
        };
      }
      try {
        const { client, server } = await load(
          `
        import { signal } from "lumiose";
        export const valid = signal(true);
        function Validity(props: { children: (valid: boolean) => any }) {
          return <>{props.children(valid())}</>;
        }
        function Field(props: { children?: any }) {
          return <section>{props.children}</section>;
        }
        export function Login() {
          return (
            <Field>
              <label>Login</label>
              <input id="login" />
              <Validity>{(v) => <p>{String(v)}</p>}</Validity>
              <output>o</output>
            </Field>
          );
        }`,
          { hot },
        );
        await serve(server, [["Login", {}]]);
        const html = visible();
        const section = document.querySelector("section")!;
        const [input, p, output] = ["input", "p", "output"].map((tag) =>
          section.querySelector(tag),
        );
        await hydrateAll(client);
        expect(warn).not.toHaveBeenCalled();
        expect(visible()).toBe(html);
        expect(section.querySelector("input")).toBe(input);
        expect(section.querySelector("p")).toBe(p);
        expect(section.querySelector("output")).toBe(output);

        const removed: Node[] = [];
        new MutationObserver((records) => {
          for (const record of records) removed.push(...record.removedNodes);
        }).observe(section, { childList: true });
        client.valid.set(false);
        flush();
        await Promise.resolve();
        expect(section.querySelector("p")!.textContent).toBe("false");
        expect(section.querySelector("input")).toBe(input);
        expect(input!.isConnected).toBe(true);
        expect(removed).toEqual([p]);
      } finally {
        delete (globalThis as Record<string, unknown>).hot;
      }
    },
  );
});

describe("hydrate: children carried by props", () => {
  it("renders the children of a spread on an element without content (TASK-347)", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      function Button(props: { children?: any; [key: string]: unknown }) {
        return <button {...props} />;
      }
      export function Page(props: { children?: any }) {
        const count = signal(0);
        return (
          <div>
            <Button class="a" onClick={() => count.set(count() + 1)}>
              <b>{count()}</b> clicks
            </Button>
            <Button class="c">{props.children}</Button>
          </div>
        );
      }`);
    const { ssr } = await import("../server/index.ts");
    await serve(server, [["Page", {}, { children: () => ssr(["<em>slot</em>"]) }]]);
    const html =
      '<div><button class="a"><b>0</b> clicks</button><button class="c"><em>slot</em></button></div>';
    expect(visible()).toBe(html);
    const [b, em] = ["b", "em"].map((tag) => document.querySelector(tag));
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(visible()).toBe(html);
    expect(document.querySelector("b")).toBe(b);
    expect(document.querySelector("em")).toBe(em);
    document.querySelector<HTMLButtonElement>("button.a")!.click();
    flush();
    expect(b!.textContent).toBe("1");
  });

  it("leaves the content of a spread without children to scripts (TASK-347)", async () => {
    const { client, server } = await load(`
      function Chips(props: { [key: string]: unknown }) {
        return <div {...props} role="list" />;
      }
      export function Page() {
        return <section><Chips id="chips" /></section>;
      }`);
    await serve(server, [["Page", {}]]);
    expect(visible()).toBe('<section><div id="chips" role="list"></div></section>');
    // A script fills the list before the island hydrates, as @lumiose/ui's combobox does.
    const chip = document.createElement("span");
    document.getElementById("chips")!.replaceChildren(chip);
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(document.getElementById("chips")!.firstChild).toBe(chip);
  });

  it("reads children destructured in a component body where they are inserted (TASK-348)", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      function Trigger(props: { children?: any; [key: string]: unknown }) {
        const { children, ...rest } = props;
        return <button type="button" {...rest}>{children}</button>;
      }
      export function Page(props: { children?: any }) {
        const count = signal(0);
        return (
          <div>
            <Trigger class="b" onClick={() => count.set(count() + 1)}>
              <i>{count()}</i>
            </Trigger>
            <Trigger class="c">{props.children}</Trigger>
          </div>
        );
      }`);
    const { ssr } = await import("../server/index.ts");
    await serve(server, [["Page", {}, { children: () => ssr(["<em>slot</em>"]) }]]);
    const html =
      '<div><button type="button" class="b"><i>0</i></button>' +
      '<button type="button" class="c"><em>slot</em></button></div>';
    expect(visible()).toBe(html);
    const [i, em] = ["i", "em"].map((tag) => document.querySelector(tag));
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(visible()).toBe(html);
    expect(document.querySelector("i")).toBe(i);
    expect(document.querySelector("em")).toBe(em);
    document.querySelector<HTMLButtonElement>("button.b")!.click();
    flush();
    expect(i!.textContent).toBe("1");
  });
});

describe("hydrate: script and style text (TASK-472 L7)", () => {
  it("writes JSON-LD and static script text as raw text that cannot end the element", async () => {
    const { client, server } = await load(`
      export function Page(props: { data: object }) {
        return (
          <div>
            <script type="application/ld+json">{JSON.stringify(props.data)}</script>
            <script type="application/ld+json" innerHTML={JSON.stringify(props.data)} />
            <script type="text/x-template">{"1 < 2 & '</script>'"}</script>
          </div>
        );
      }`);
    const data = { name: "</script><img src=x>", note: "1 < 2 & 3" };
    await serve(server, [["Page", { data }]]);
    const read = () =>
      [...document.querySelectorAll("script:not([data-l-islands]):not([type='application/json'])")]
        .filter((script) => !script.hasAttribute("data-l-payload"))
        .map((script) => script.textContent);
    expect(document.querySelector("img")).toBe(null);
    const [ld, inner, template] = read();
    expect(JSON.parse(ld!)).toEqual(data);
    expect(JSON.parse(inner!)).toEqual(data);
    expect(template).toBe("1 < 2 & '<\\/script>'");
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(document.querySelector("img")).toBe(null);
    expect(
      read()
        .slice(0, 2)
        .map((text) => JSON.parse(text!)),
    ).toEqual([data, data]);
  });
});

type ParsedElement = DefaultTreeAdapterTypes.Element;

/** Elements of `html` as the HTML standard's parser (parse5) builds them, in document order. */
function parsedElements(html: string): ParsedElement[] {
  const found: ParsedElement[] = [];
  const walk = (nodes: DefaultTreeAdapterTypes.ChildNode[]) => {
    for (const node of nodes) {
      if (!("tagName" in node)) continue;
      found.push(node);
      walk(node.childNodes);
    }
  };
  walk(parseFragment(html).childNodes);
  return found;
}

function textOf(element: ParsedElement): string {
  return element.childNodes.map((node) => ("value" in node ? node.value : "")).join("");
}

describe("hydrate: script and style text inside <svg> and <math> (TASK-495)", () => {
  it("opens no tag from the text of a <style> or <script> component in foreign content, and hydrates", async () => {
    const { client, server } = await load(`
      function Sheet(props: { css: string }) {
        return <style>{props.css}</style>;
      }
      function Layer(props: { css: string }) {
        return <g><style>{props.css}</style></g>;
      }
      function Code(props: { code: string }) {
        return <script type="text/x-template">{props.code}</script>;
      }
      export function Page(props: { payload: string }) {
        return (
          <div>
            <svg><Sheet css={props.payload} /><Layer css={props.payload} /></svg>
            <math><mi>x</mi><Code code={props.payload} /></math>
          </div>
        );
      }`);
    const payload = "<img src=x onerror=alert(1)>";
    const html = await renderToString(() =>
      island("/src/case#Page", server.Page, { payload }, "load"),
    );
    const parsed = parsedElements(html);
    expect(parsed.map((element) => element.tagName)).not.toContain("img");
    const svg = "http://www.w3.org/2000/svg";
    const math = "http://www.w3.org/1998/Math/MathML";
    const foreign = parsed.filter(
      (element) =>
        element.namespaceURI !== "http://www.w3.org/1999/xhtml" &&
        ["style", "script"].includes(element.tagName),
    );
    expect(foreign.map((element) => [element.namespaceURI, element.tagName])).toEqual([
      [svg, "style"],
      [svg, "style"],
      [math, "script"],
    ]);
    for (const element of foreign) {
      expect(element.childNodes.every((node) => !("tagName" in node))).toBe(true);
    }
    // A root <style> or <script> is raw text, which CSS and JavaScript read back; the <style> of
    // the <g> is SVG, escaped text that the parser decodes.
    expect(foreign.map(textOf)).toEqual([
      rawText(payload, "style"),
      payload,
      rawText(payload, "script"),
    ]);
    document.body.innerHTML = html;
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(document.querySelector("img")).toBe(null);
  });
});

describe("hydrate: written content next to a spread (TASK-478)", () => {
  it("renders innerHTML and textContent written next to a spread, then updates them", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export const html = signal("<b>bold</b>");
      function Html({ html, ...rest }: { html: string; [key: string]: unknown }) {
        return <div {...rest} innerHTML={html} />;
      }
      export function Page() {
        return (
          <section>
            <Html class="a" html={html()} />
            <p {...{ class: "b" }} textContent={"1 < 2"} />
          </section>
        );
      }`);
    await serve(server, [["Page", {}]]);
    const expected = '<section><div class="a"><b>bold</b></div><p class="b">1 &lt; 2</p></section>';
    expect(visible()).toBe(expected);
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(visible()).toBe(expected);
    client.html.set("<i>italic</i>");
    flush();
    expect(document.querySelector("div.a")!.innerHTML).toBe("<i>italic</i>");
  });
});

/** The `title` and `srcdoc` of the document's iframes. */
function frameAttributes(): (string | null)[][] {
  return [...document.querySelectorAll("iframe")].map((frame) => [
    frame.getAttribute("title"),
    frame.getAttribute("srcdoc"),
  ]);
}

describe("hydrate: srcdoc only as a written prop (TASK-496)", () => {
  it("drops the srcdoc of a spread and applies a written one, next to a spread too", async () => {
    const { client, server } = await load(`
      import { signal } from "lumiose";
      export const html = signal("<p>ok</p>");
      export function Page(props: { payload: Record<string, unknown> }) {
        return (
          <section>
            <iframe class="a" {...props.payload} />
            <iframe class="b" {...props.payload} srcdoc={html()} />
            <iframe class="c" srcdoc={html()} />
          </section>
        );
      }`);
    const payload = { title: "t", srcdoc: "<b>injected</b>", srcDoc: "<b>injected</b>" };
    await serve(server, [["Page", { payload }]]);
    const expected = [
      ["t", null],
      ["t", "<p>ok</p>"],
      [null, "<p>ok</p>"],
    ];
    expect(frameAttributes()).toEqual(expected);
    await hydrateAll(client);
    expect(warn).not.toHaveBeenCalled();
    expect(frameAttributes()).toEqual(expected);
    client.html.set("<p>new</p>");
    flush();
    expect(document.querySelector("iframe.b")!.getAttribute("srcdoc")).toBe("<p>new</p>");
  });
});

describe("hydrate: strict-CSP style props (TASK-526)", () => {
  it("unsets a style property the client removes instead of falling back to the server rule", async () => {
    const { client, server } = await load(
      `
      import { signal } from "lumiose";
      export const on = signal(true);
      export function Page() {
        return (
          <div>
            <p class="keyed" style={{ color: on() ? "red" : null, margin: "0px" }}>a</p>
            <p class="string" style={on() ? "color: red; margin: 0px" : "margin: 0px"}>b</p>
            <p class="object" style={on() ? { color: "red", margin: "0px" } : { margin: "0px" }}>c</p>
            <p class="static" style="color: red">d</p>
          </div>
        );
      }`,
      { strictCsp: true },
    );
    const shell = await renderToStream(
      () => island("/src/case#Page", server.Page, {}, "load", undefined, undefined),
      { strictStyles: true, resolveAll: true },
    );
    const styles = document.createElement("div");
    styles.innerHTML = shell.head;
    const sheets = [...styles.children];
    document.head.append(...sheets);
    try {
      document.body.innerHTML = shell.body;
      const paragraphs = [...document.querySelectorAll("p")];
      const colors = () => paragraphs.map((p) => getComputedStyle(p).color);
      const margins = () => paragraphs.slice(0, 3).map((p) => getComputedStyle(p).margin);
      const inherited = getComputedStyle(document.body).color;
      // The server wrote rules, not style attributes.
      expect(paragraphs.map((p) => [p.hasAttribute("data-l-v"), p.hasAttribute("style")])).toEqual(
        paragraphs.map(() => [true, false]),
      );
      expect(colors()).toEqual(["red", "red", "red", "red"]);
      expect(inherited).not.toBe("red");

      await hydrateAll(client);
      expect(warn).not.toHaveBeenCalled();
      expect(colors()).toEqual(["red", "red", "red", "red"]);
      expect(margins()).toEqual(["0px", "0px", "0px"]);

      // Each binding removes the color: it is inherited again, as without CSP, where it fell back
      // to the server rule's red before. The margin stays.
      client.on.set(false);
      flush();
      expect(colors()).toEqual([inherited, inherited, inherited, "red"]);
      expect(margins()).toEqual(["0px", "0px", "0px"]);
    } finally {
      for (const sheet of sheets) sheet.remove();
    }
  });
});

describe("hydrate and islands edge cases", () => {
  it("lets hydration MISMATCH pass through ErrorBoundary to the island fallback", async () => {
    const { client, server } = await load(`
      import { ErrorBoundary } from "lumiose";
      export const calls: unknown[] = [];
      export function Page() {
        return (
          <ErrorBoundary fallback={(err) => { calls.push(err); return <p class="fb">fallback</p>; }}>
            <div class="inner">ok</div>
          </ErrorBoundary>
        );
      }`);
    await serve(server, [["Page", {}]]);
    // Corrupt the server HTML inside ErrorBoundary so claiming fails with MISMATCH.
    document.querySelector(".inner")!.replaceWith(document.createElement("span"));
    await hydrateAll(client);
    expect(client.calls).toEqual([]);
    expect(document.querySelector(".fb")).toBeNull();
    expect(document.querySelector(".inner")?.textContent).toBe("ok");
  });

  it("wakes an island waiting on a streamed Suspense slot even without a second data-l-islands script", async () => {
    const { client, server } = await load(`
      import { Suspense } from "lumiose";
      export async function ServerSlow() {
        const m = await (globalThis as any).api.slowSlot();
        return <em class="loaded">{m.name}</em>;
      }
      export function Shell(props: { children?: unknown }) {
        return <div class="shell" onClick={() => ((globalThis as any).shellClicks = ((globalThis as any).shellClicks ?? 0) + 1)}>{props.children}</div>;
      }
      export function Page() {
        return (
          <Shell client:load>
            <Suspense fallback={<span class="wait">waiting</span>}>
              <ServerSlow />
            </Suspense>
          </Shell>
        );
      }`);
    const gate = deferred<{ name: string }>();
    (api as unknown as Record<string, unknown>).slowSlot = () => gate.promise;
    (globalThis as any).shellClicks = 0;
    const shell = await renderToStream(() => server.Page({}));
    document.body.innerHTML = shell.body;
    expect(document.querySelector(".wait")?.textContent).toBe("waiting");
    const ref = JSON.parse(document.querySelector("script[data-l-islands]")!.textContent!)[0].ref;
    let loaded = 0;
    const scan = loadIslands({
      [ref]: () => {
        loaded++;
        return Promise.resolve(client.Shell);
      },
    });
    await settle();
    expect(loaded).toBe(0);

    gate.resolve({ name: "done" });
    const reader = shell.stream!.getReader();
    let streamed = "";
    for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
      streamed += chunk.value;
      appendChunk(chunk.value);
    }
    expect(streamed).not.toContain("data-l-islands");
    expect(document.querySelector(".loaded")?.textContent).toBe("done");
    scan();
    await settle();
    expect(loaded).toBe(1);
    document.querySelector<HTMLElement>(".shell")!.click();
    expect((globalThis as any).shellClicks).toBe(1);
  });

  it("ignores detached island markers when a deferred trigger fires", async () => {
    const { client, server } = await load(`
      export function Box() {
        return <p>hi</p>;
      }`);
    const shell = await renderToStream(() => island("/src/case#Box", server.Box, {}, "idle"));
    document.body.innerHTML = shell.body;
    const origRic = globalThis.requestIdleCallback;
    let trigger!: () => void;
    globalThis.requestIdleCallback = ((cb: IdleRequestCallback) => {
      trigger = () => cb({ didTimeout: false, timeRemaining: () => 50 });
      return 1;
    }) as typeof requestIdleCallback;
    try {
      loadIslands({ "/src/case#Box": () => Promise.resolve(client.Box) });
      document.body.innerHTML = "";
      expect(() => trigger()).not.toThrow();
    } finally {
      globalThis.requestIdleCallback = origRic;
    }
  });

  it("cancels async hydration mismatch fallback when the island is disposed first", async () => {
    const { client, server } = await load(`
      export let renders = 0;
      export async function AsyncBox() {
        renders++;
        const m = await (globalThis as any).api.asyncGate();
        return <section class="after">{m.name}</section>;
      }`);
    (api as unknown as Record<string, unknown>).asyncGate = () => Promise.resolve({ name: "ssr" });
    const shell = await renderToStream(() =>
      island("/src/case#AsyncBox", server.AsyncBox, {}, "load"),
    );
    document.body.innerHTML = shell.body;
    const gate = deferred<{ name: string }>();
    (api as unknown as Record<string, unknown>).asyncGate = () => gate.promise;
    const comments: Comment[] = [];
    const walker = document.createTreeWalker(document.body, 128);
    for (let c = walker.nextNode() as Comment | null; c; c = walker.nextNode() as Comment | null) {
      if (/^\/?l:\d+$/.test(c.data)) comments.push(c);
    }
    const [start, end] = comments;
    const dispose = hydrate(client.AsyncBox, {}, start!, end!, {});
    // Mutate DOM to force mismatch after await resolves.
    while (start!.nextSibling && start!.nextSibling !== end) start!.nextSibling.remove();
    start!.after(document.createElement("aside"));
    gate.resolve({ name: "late" });
    await Promise.resolve();
    dispose();
    start!.remove();
    end!.remove();
    await settle();
    expect(client.renders).toBe(1);
  });

  it("handles Object.prototype property names as hydration slot names", async () => {
    const { client } = await load(`
      export function Card(props: { toString?: unknown; constructor?: unknown }) {
        return <div class="card">{props.toString}{props.constructor}</div>;
      }`);
    document.body.innerHTML = `<!--l:0--><div class="card"><!--[--><!--]--><!--[--><!--]--></div><!--/l:0-->`;
    const comments: Comment[] = [];
    const walker = document.createTreeWalker(document.body, 128);
    for (let c = walker.nextNode() as Comment | null; c; c = walker.nextNode() as Comment | null) {
      if (/^\/?l:\d+$/.test(c.data)) comments.push(c);
    }
    const [start, end] = comments;
    const dispose = hydrate(client.Card, {}, start!, end!, undefined, ["toString", "constructor"]);
    try {
      expect(warn).not.toHaveBeenCalled();
      expect(document.querySelector(".card")?.textContent).toBe("");
    } finally {
      dispose();
    }
  });
});
