// Deferred attribute values (./later.ts, TASK-690): read once the HTML of their unit has rendered,
// written through `attr()`, without changing flush points or hydration markers.
import { describe, expect, it, vi } from "vitest";
import { Suspense } from "./components.ts";
import {
  $await,
  $leave,
  attr,
  createComponent,
  insert,
  island,
  list,
  rawText,
  renderToStream,
  renderToString,
  spreadAttrs,
  ssr,
  text,
} from "./index.ts";
import { later } from "./later.ts";
import { renderShell } from "./render.ts";

type Props = any;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function chunks(stream: ReadableStream<string> | null): Promise<string> {
  let out = "";
  if (stream === null) return out;
  for await (const chunk of stream) out += chunk;
  return out;
}

/** A shared cell the parts of one "field" read and write while they render. */
function cell() {
  return { target: "default", descriptions: [] as string[] };
}

/** `<label for>` its field's target: written before the control that sets it. */
function Label(props: Props) {
  return ssr(
    ["<label", ">Name</label>"],
    attr(
      "for",
      later(() => props.field.target),
    ),
  );
}

/** A control that sets its field's target and lists every description, whatever the order. */
function Control(props: Props) {
  props.field.target = props.id;
  return ssr(
    ["<input", "", ">"],
    attr("id", props.id),
    attr(
      "aria-describedby",
      later(() => props.field.descriptions.join(" ") || undefined),
    ),
  );
}

function Description(props: Props) {
  props.field.descriptions.push(props.id);
  return ssr(["<p", ">Hint</p>"], attr("id", props.id));
}

/** `async function SlowDescription`: registers after an await. */
async function SlowDescription(props: Props) {
  try {
    (await $await(() => sleep(2), 0))();
    props.field.descriptions.push(props.id);
    return ssr(["<p", ">Late</p>"], attr("id", props.id));
  } finally {
    $leave();
  }
}

const part = (component: (props: Props) => unknown, props: Props) =>
  createComponent(component, props);

function suspense(fallback: string, children: () => unknown) {
  return createComponent(Suspense, {
    get fallback() {
      return ssr([`<i>${fallback}</i>`]);
    },
    get children() {
      return children();
    },
  });
}

function Wrapper(props: Props) {
  return ssr(["<span>", "</span>"], insert(props.children));
}

const boom = () => {
  throw new Error("boom");
};

/** `later(get)`, or the value at once. */
const deferIf = (deferred: boolean, get: () => unknown) => (deferred ? later(get) : get());

function Seen(props: Props) {
  return ssr(
    [`<${props.tag}`, `>${props.tag}</${props.tag}>`],
    attr(
      "data-seen",
      deferIf(props.deferred, () => props.field.descriptions.join(" ")),
    ),
  );
}

/** A shell part and a streamed boundary that read which descriptions rendered. */
function streamed(deferred: boolean) {
  const field = cell();
  return renderShell(() =>
    ssr(
      ["<main>", "", "</main>"],
      part(Seen, { field, deferred, tag: "b" }),
      suspense("loading", () =>
        ssr(
          ["<div>", "", "</div>"],
          part(SlowDescription, { field, id: "late" }),
          part(Seen, { field, deferred, tag: "em" }),
        ),
      ),
    ),
  );
}

function Panel(props: Props) {
  const field = cell();
  field.target = "x";
  return ssr(
    ["<section><label", ">", "</label>", "<input", "></section>"],
    attr(
      "for",
      deferIf(props.deferred, () => field.target),
    ),
    text("Name"),
    list(["a", "b"], (item: string) => ssr(["<p>", "</p>"], text(item))),
    attr("id", "x"),
  );
}

const islandPage = (deferred: boolean) =>
  renderToStream(() => island("/src/Panel.stsx#Panel", Panel, { deferred }, "load"));

describe("later()", () => {
  it("reads the value after the later siblings rendered", async () => {
    const field = cell();
    const html = await renderToString(() =>
      ssr(
        ["<div>", "", "", "", "</div>"],
        part(Label, { field }),
        part(Control, { field, id: "email" }),
        part(Description, { field, id: "d1" }),
        part(Description, { field, id: "d2" }),
      ),
    );
    expect(html).toBe(
      '<div><label for="email">Name</label><input id="email" aria-describedby="d1 d2">' +
        '<p id="d1">Hint</p><p id="d2">Hint</p></div>',
    );
  });

  it("reaches parts a wrapper or a list already joined into its HTML", async () => {
    const field = cell();
    const html = await renderToString(() =>
      ssr(
        ["<div>", "", "", "</div>"],
        createComponent(Wrapper, {
          get children() {
            return part(Label, { field });
          },
        }),
        list(["a"], () => part(Control, { field, id: "own" })),
        list(["d1", "d2"], (id: string) => part(Description, { field, id })),
      ),
    );
    expect(html).toBe(
      '<div><span><label for="own">Name</label></span><input id="own" aria-describedby="d1 d2">' +
        '<p id="d1">Hint</p><p id="d2">Hint</p></div>',
    );
  });

  it("waits for async siblings outside <Suspense>, as the shell does", async () => {
    const field = cell();
    const shell = await renderShell(() =>
      ssr(
        ["<div>", "", "</div>"],
        part(Control, { field, id: "x" }),
        part(SlowDescription, { field, id: "late" }),
      ),
    );
    expect(shell.html).toBe(
      '<div><input id="x" aria-describedby="late"><p id="late">Late</p></div>',
    );
    expect(shell.stream).toBeNull();
  });

  it("leaves a synchronous <Suspense> inline, with its values read", async () => {
    const field = cell();
    const shell = await renderShell(() =>
      suspense("…", () =>
        ssr(["", "", ""], part(Control, { field, id: "x" }), part(Description, { field, id: "d" })),
      ),
    );
    expect(shell.html).toBe('<input id="x" aria-describedby="d"><p id="d">Hint</p>');
    expect(shell.stream).toBeNull();
  });

  it("does not change what streams: a boundary reads its own values when it is ready", async () => {
    const shell = await streamed(true);
    // The shell is sent before the boundary renders: its value cannot see the boundary's parts.
    expect(shell.html).toBe(
      '<main><b data-seen="">b</b><?start name="lb0"><i>loading</i><?end></main>',
    );
    const chunk = await chunks(shell.stream);
    expect(chunk).toContain(
      '<template for="lb0"><div><p id="late">Late</p><em data-seen="late">em</em></div></template>',
    );
    // Without deferral, the boundary's value is read while it renders, before the await ends.
    const plain = await streamed(false);
    expect(plain.html).toBe(shell.html);
    expect((await chunks(plain.stream)).replace('data-seen=""', 'data-seen="late"')).toBe(chunk);
  });

  it("reads a value in the shell after every boundary when everything renders into it", async () => {
    const field = cell();
    const html = await renderToString(() =>
      ssr(
        ["", "", ""],
        part(Control, { field, id: "x" }),
        suspense("…", () => part(SlowDescription, { field, id: "late" })),
      ),
    );
    expect(html).toBe('<input id="x" aria-describedby="late"><p id="late">Late</p>');
  });

  it("waits for all inlined boundaries when streaming stops before the shell completes", async () => {
    const field = cell();
    let streaming = true;
    const shell = await renderShell(
      () => {
        const control = suspense("control", () =>
          Promise.resolve(part(Control, { field, id: "x" })),
        );
        const hint = suspense("hint", () => part(SlowDescription, { field, id: "late" }));
        streaming = false;
        return [control, hint];
      },
      { streaming: () => streaming },
    );
    expect(shell.stream).toBeNull();
    expect(shell.html).toBe('<input id="x" aria-describedby="late"><p id="late">Late</p>');
  });

  it("does not read a pending shell's attributes after abort", async () => {
    const controller = new AbortController();
    const gate = Promise.withResolvers<void>();
    const get = vi.fn(() => "v");
    const shell = renderShell(
      () => ssr(["<p", ">", "</p>"], attr("title", later(get)), gate.promise),
      { signal: controller.signal },
    );
    controller.abort(new Error("gone"));
    await expect(shell).rejects.toThrow("gone");
    gate.resolve();
    await sleep(0);
    expect(get).not.toHaveBeenCalled();
  });

  it("keeps island markers and records as they are", async () => {
    const deferred = await islandPage(true);
    const plain = await islandPage(false);
    // The same HTML and records, but for the prop that chose the variant.
    expect(deferred.body.replace('"deferred":true', '"deferred":false')).toBe(plain.body);
    expect(deferred.body).toContain(
      '<!--l:0--><section><label for="x">Name</label><!--[--><p>a</p>',
    );
  });

  it.each(["attribute", "script", "island"])(
    "rejects unfinished JSX serialized into a %s",
    async (sink) => {
      const get = vi.fn(() => 'a" & b');
      await expect(
        renderToString(() => {
          const children = ssr(["<input", ">"], attr("title", later(get)));
          const preview = JSON.stringify({ children });
          if (sink === "attribute") return ssr(["<p", "></p>"], attr("data-preview", preview));
          if (sink === "script")
            return ssr(
              ['<script type="application/json">', "</script>"],
              rawText(preview, "script", true),
            );
          return island("/Panel#Panel", Panel, { preview }, "load");
        }),
      ).rejects.toThrow("pending deferred attributes");
      expect(get).not.toHaveBeenCalled();
      expect(JSON.stringify(ssr(["<p>ready</p>"]))).toBe('{"t":"<p>ready</p>"}');
    },
  );

  it("cannot substitute a copied HTML string in an escaped context", async () => {
    const html = await renderToString(() => {
      const token = attr(
        "title",
        later(() => "private"),
      );
      return ssr(
        ["<p", ">", "</p><script>", "</script>"],
        attr("data-copy", token),
        text(token),
        rawText(token, "script"),
      );
    });
    expect(html).not.toContain("private");
  });

  it("escapes, omits and checks URLs as attr() does", async () => {
    const html = await renderToString(() =>
      ssr(
        ["<a", "", "", "", "", ">x</a>"],
        attr(
          "title",
          later(() => 'say "hi" & bye'),
        ),
        attr(
          "href",
          later(() => "javascript:alert(1)"),
        ),
        attr(
          "data-none",
          later(() => null),
        ),
        attr(
          "hidden",
          later(() => true),
        ),
        attr(
          "aria-busy",
          later(() => false),
        ),
      ),
    );
    expect(html).toBe(
      `<a title="say &quot;hi&quot; &amp; bye"${attr("href", "javascript:alert(1)")} hidden aria-busy="false">x</a>`,
    );
  });

  it("works in spreads and on custom elements", async () => {
    const html = await renderToString(() =>
      ssr(
        ["<lu-x", "></lu-x><p", "></p>"],
        spreadAttrs({ "data-a": later(() => "a"), obj: later(() => ({})) }, true),
        spreadAttrs({ id: later(() => "p") }),
      ),
    );
    expect(html).toBe('<lu-x data-a="a"></lu-x><p id="p"></p>');
  });

  it("reads each value once, also when its HTML renders twice", async () => {
    const get = vi.fn(() => "v");
    const html = await renderToString(() => {
      const node = ssr(["<p", "></p>"], attr("title", later(get)));
      return ssr(["", "", ""], node, node);
    });
    expect(html).toBe('<p title="v"></p><p title="v"></p>');
    expect(get).toHaveBeenCalledTimes(1);
  });

  it("shares a read across different attributes and nested values, separately per render", async () => {
    const get = vi.fn(() => "v");
    const value = later(get);
    const root = () =>
      ssr(
        ["<p", "", "", "></p>"],
        attr("title", value),
        attr("id", value),
        attr(
          "data-copy",
          later(() => value),
        ),
      );
    const expected = '<p title="v" id="v" data-copy="v"></p>';
    expect(await Promise.all([renderToString(root), renderToString(root)])).toEqual([
      expected,
      expected,
    ]);
    expect(get).toHaveBeenCalledTimes(2);
  });

  it("reports the resolved boundary HTML to instrumentation", async () => {
    const observed: Promise<unknown>[] = [];
    const shell = await renderShell(
      () =>
        suspense("pending", () =>
          Promise.resolve(
            ssr(
              ["<p", "></p>"],
              attr(
                "title",
                later(() => "x"),
              ),
            ),
          ),
        ),
      { onBoundary: (promise) => observed.push(promise) },
    );
    await chunks(shell.stream);
    expect(await Promise.all(observed)).toEqual(['<p title="x"></p>']);
  });

  it.each([true, false])(
    "shares a failure and rejects both observed boundaries (streaming %s)",
    async (stream) => {
      const get = vi.fn(boom);
      const errors: unknown[] = [];
      const observed: Promise<unknown>[] = [];
      let streaming = true;
      const shell = await renderShell(
        () => {
          const node = ssr(["<p", "></p>"], attr("title", later(get)));
          const boundaries = ["one", "two"].map((name) =>
            suspense(name, () => Promise.resolve(node)),
          );
          streaming = stream;
          return boundaries;
        },
        {
          streaming: () => streaming,
          onError: (error) => errors.push(error),
          onBoundary: (promise) => observed.push(promise),
        },
      );
      expect(await chunks(shell.stream)).toBe("");
      expect(shell.html).toContain("<i>one</i>");
      expect(shell.html).toContain("<i>two</i>");
      expect(get).toHaveBeenCalledTimes(1);
      expect(errors).toHaveLength(2);
      expect(errors[1]).toBe(errors[0]);
      expect(await Promise.allSettled(observed)).toEqual(
        errors.map((reason) => ({ status: "rejected", reason })),
      );
    },
  );

  it("writes the value at once outside a render, and nested values settle", () => {
    expect(
      attr(
        "title",
        later(() => later(() => "v")),
      ),
    ).toBe(' title="v"');
  });

  it("leaves text that looks like a placeholder alone", async () => {
    const html = await renderToString(() =>
      ssr(
        ["<p", ">", "</p>"],
        attr(
          "title",
          later(() => "v"),
        ),
        text("\uE000:0\uE001"),
      ),
    );
    expect(html).toBe('<p title="v">\uE000:0\uE001</p>');
  });

  it("fails the render when a value throws in the shell, keeps a boundary's fallback in a chunk", async () => {
    await expect(
      renderToString(() => ssr(["<p", "></p>"], attr("title", later(boom)))),
    ).rejects.toThrow("boom");
    const errors: unknown[] = [];
    const shell = await renderShell(
      () =>
        suspense("kept", () =>
          ssr(
            ["", "<p", "></p>"],
            part(SlowDescription, { field: cell(), id: "d" }),
            attr("title", later(boom)),
          ),
        ),
      { onError: (error) => errors.push(error) },
    );
    expect(shell.html).toBe('<?start name="lb0"><i>kept</i><?end>');
    expect(await chunks(shell.stream)).toBe("");
    expect(errors).toEqual([expect.objectContaining({ message: "boom" })]);
  });
});
