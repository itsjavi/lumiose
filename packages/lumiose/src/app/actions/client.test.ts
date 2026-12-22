// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";
import type { ActionContext } from "../server/context.ts";
import { redirect } from "../server/control.ts";
import { app } from "../server/__fixtures__/app.ts";
import { ACTION_HEADER, fail } from "./protocol.ts";

type Client = typeof import("./client.ts");
type FetchJSON = typeof import("../fetch-json.ts");
type Core = typeof import("../../core/effect.ts");

let client: Client;
let fetchModule: FetchJSON;
let core: Core;
let requests: Request[];
let navigation: {
  clientRouted: boolean;
  navigate: Mock<(href: string) => void>;
  invalidate: Mock<() => void>;
};

/** Each test gets fresh module state (the actionData() signal is created on first read). */
beforeEach(async () => {
  vi.resetModules();
  client = await import("./client.ts");
  // The same reactive core instance as the fresh client module.
  core = await import("../../core/effect.ts");
  fetchModule = await import("../fetch-json.ts");
  requests = [];
  navigation = { clientRouted: true, navigate: vi.fn(), invalidate: vi.fn() };
  client.setClientNavigation(navigation);
  history.replaceState(null, "", "/todos");
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.head.innerHTML = "";
  document.body.innerHTML = "";
});

/** Answers every fetch with `respond`, recording the requests. */
function serve(respond: (request: Request) => Response | Promise<Response>) {
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const request = new Request(input, init);
    requests.push(request);
    return respond(request);
  });
}

const actionResult = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", [ACTION_HEADER]: "1" },
  });

function render(html: string): HTMLFormElement {
  document.body.innerHTML = html;
  return document.querySelector("form")!;
}

describe("submit()", () => {
  it("posts the form with the JSON protocol and sets actionData()", async () => {
    serve(() =>
      actionResult({
        type: "success",
        status: 200,
        data: { at: { $: "D", v: "1970-01-01T00:00:00.000Z" } },
      }),
    );
    const form = render(
      '<form method="post" action="?/add"><input name="title" value="milk"></form>',
    );
    const result = await client.submit(form);
    expect(result).toEqual({ type: "success", status: 200, data: { at: new Date(0) } });
    expect(client.actionData()).toEqual({ at: new Date(0) });

    const [request] = requests;
    expect(request!.method).toBe("POST");
    expect(request!.url).toBe("http://localhost:3000/todos?/add");
    expect(request!.headers.get("accept")).toBe("application/json");
    expect(request!.headers.get(ACTION_HEADER)).toBe("1");
    expect((await request!.formData()).get("title")).toBe("milk");
  });

  it("tracks submissions in flight with isSubmitting(), also per named action, and isBusy()", async () => {
    let finish!: () => void;
    serve(
      () =>
        new Promise((resolve) => {
          finish = () => resolve(actionResult({ type: "success", status: 200 }));
        }),
    );
    const seen: string[] = [];
    const { effect, flush } = core;
    const { isBusy } = await import("../../core/async.ts");
    const stop = effect(() => {
      seen.push(
        `${client.isSubmitting()}/${client.isSubmitting("add")}/${client.isSubmitting("remove")} busy=${isBusy()}`,
      );
    });
    flush();
    const pending = client.submit({ title: "milk" }, { action: "?/add" });
    flush();
    await vi.waitFor(() => expect(requests).toHaveLength(1));
    finish();
    await pending;
    flush();
    stop();
    expect(seen).toEqual([
      "false/false/false busy=false",
      "true/true/false busy=true",
      "false/false/false busy=false",
    ]);
  });

  it("enhances a submit event: prevents the native submission and posts the submitter", async () => {
    serve(() => actionResult({ type: "success", status: 200, data: "removed" }));
    const form = render(
      '<form method="post"><input name="id" value="7"><button name="intent" value="remove" formaction="?/remove">x</button></form>',
    );
    const done = new Promise<unknown>((resolve) => {
      form.addEventListener("submit", (event) => resolve(client.submit(event)));
    });
    const button = form.querySelector("button")!;
    const event = new SubmitEvent("submit", { cancelable: true, bubbles: true, submitter: button });
    form.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(await done).toMatchObject({ type: "success", data: "removed" });
    expect(requests[0]!.url).toBe("http://localhost:3000/todos?/remove");
    const sent = await requests[0]!.formData();
    expect([...sent]).toEqual([
      ["id", "7"],
      ["intent", "remove"],
    ]);
  });

  it("resolves failures with their data and sets actionData()", async () => {
    serve(() => actionResult({ type: "failure", status: 422, data: { title: "required" } }, 422));
    const result = await client.submit(new FormData());
    expect(result).toEqual({ type: "failure", status: 422, data: { title: "required" } });
    expect(client.actionData()).toEqual({ title: "required" });
    // No form and no action: the current page's default action.
    expect(requests[0]!.url).toBe("http://localhost:3000/todos");
  });

  it("follows redirect results through the navigation hook", async () => {
    serve(() => actionResult({ type: "redirect", status: 303, location: "/todos/1" }));
    expect(await client.submit({ title: "milk" })).toEqual({
      type: "redirect",
      status: 303,
      location: "/todos/1",
    });
    expect(navigation.navigate).toHaveBeenCalledWith("/todos/1");
    expect(client.actionData()).toBeUndefined();
  });

  it("rejects with a FetchError for error results and other failed responses", async () => {
    serve(() =>
      actionResult({ type: "error", status: 403, error: { message: "Admins only" } }, 403),
    );
    const denied = await client.submit({}).catch((caught: unknown) => caught);
    expect(fetchModule.isFetchError(denied)).toBe(true);
    expect(denied).toMatchObject({ status: 403, message: "Admins only" });
    expect(client.isSubmitting()).toBe(false);

    serve(() => new Response("Method Not Allowed", { status: 405 }));
    await expect(client.submit({})).rejects.toMatchObject({
      status: 405,
      data: "Method Not Allowed",
    });
  });

  it("rejects network failures with a FetchError (status 0) and keeps aborts as AbortError", async () => {
    const offline = new TypeError("Failed to fetch");
    serve(() => Promise.reject(offline));
    const failed = await client.submit({}).catch((caught: unknown) => caught);
    expect(fetchModule.isFetchError(failed)).toBe(true);
    expect(failed).toMatchObject({
      status: 0,
      message: "Network error: Failed to fetch",
      url: "http://localhost:3000/todos",
      cause: offline,
    });
    expect(client.isSubmitting()).toBe(false);

    const abort = new DOMException("The operation was aborted.", "AbortError");
    serve(() => Promise.reject(abort));
    await expect(client.submit({})).rejects.toBe(abort);
    expect(client.isSubmitting()).toBe(false);
    // Rejected submissions leave the isBusy() registry too.
    const { isBusy } = await import("../../core/async.ts");
    expect(isBusy()).toBe(false);
  });

  it("resolves responses outside the protocol as success with their body", async () => {
    serve(() => Response.json({ id: 1 }, { status: 201 }));
    expect(await client.submit({}, { action: "/api/items" })).toEqual({
      type: "success",
      status: 201,
      data: { id: 1 },
    });
  });

  it("refuses forms that do not post", async () => {
    const form = render('<form><input name="q"></form>');
    await expect(client.submit(form)).rejects.toThrow(/needs method="post" \(got get\)/);
    expect(client.isSubmitting()).toBe(false);
  });

  it("posts a form that has a field named method", async () => {
    serve(() => actionResult({ type: "success", status: 200 }));
    const form = render('<form method="POST"><input name="method" value="card"></form>');
    // Browsers expose the field as `form.method`; happy-dom may not.
    Object.defineProperty(form, "method", { value: form.querySelector("input") });
    await client.submit(form);
    expect(requests[0]!.method).toBe("POST");
    expect((await requests[0]!.formData()).get("method")).toBe("card");
  });

  it("sends records as form data, with repeated fields for arrays", async () => {
    serve(() => actionResult({ type: "success", status: 200 }));
    await client.submit({ tag: ["a", "b"], title: "milk" }, { action: "?/tag" });
    expect([...(await requests[0]!.formData())]).toEqual([
      ["tag", "a"],
      ["tag", "b"],
      ["title", "milk"],
    ]);
  });
});

describe("submit() refreshes client-routed pages after a success (decision-20, TASK-105)", () => {
  it("runs invalidate() once the submission left isBusy(), and resolves after it", async () => {
    serve(() => actionResult({ type: "success", status: 200, data: "saved" }));
    const { isBusy } = await import("../../core/async.ts");
    const seen: string[] = [];
    let refreshed!: () => void;
    navigation.invalidate.mockImplementation(() => {
      seen.push(`submitting=${client.isSubmitting()} busy=${isBusy()} data=${client.actionData()}`);
      return new Promise<void>((resolve) => {
        refreshed = resolve;
      });
    });
    let resolved = false;
    const done = client.submit({ title: "milk" }).then((result) => {
      resolved = true;
      return result;
    });
    await vi.waitFor(() => expect(navigation.invalidate).toHaveBeenCalledTimes(1));
    // The SPA's invalidate() waits for isBusy() to clear: the submission must not hold it.
    expect(seen).toEqual(["submitting=false busy=false data=saved"]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(resolved).toBe(false);
    refreshed();
    expect(await done).toEqual({ type: "success", status: 200, data: "saved" });
  });

  it("leaves failures, redirects and errors alone, and opts out with { invalidate: false }", async () => {
    serve(() => actionResult({ type: "failure", status: 422, data: {} }, 422));
    await client.submit({});
    serve(() => actionResult({ type: "redirect", status: 303, location: "/todos/1" }));
    await client.submit({});
    serve(() => actionResult({ type: "error", status: 500, error: { message: "boom" } }, 500));
    await expect(client.submit({})).rejects.toMatchObject({ status: 500 });
    serve(() => actionResult({ type: "success", status: 200 }));
    await client.submit({}, { invalidate: false });
    expect(navigation.invalidate).not.toHaveBeenCalled();
    await client.submit({});
    expect(navigation.invalidate).toHaveBeenCalledTimes(1);
  });

  it("refetches only the targets of { invalidate: [...] }, on SPA and MPA pages (TASK-195)", async () => {
    const dom = await import("../../dom/index.ts");
    const { query } = await import("../cache/client.ts");
    const stats = vi.fn(async () => stats.mock.calls.length);
    const users = vi.fn(async () => "users");
    const View = dom.$async(async function View(props: { k: string; fn: () => Promise<unknown> }) {
      try {
        return String((await dom.$await(() => query([props.k], props.fn), 0))());
      } finally {
        dom.$leave();
      }
    });
    const box = document.createElement("div");
    const dispose = dom.render(
      () => [
        dom.createComponent(View, { k: "stats", fn: stats }),
        dom.createComponent(View, { k: "users", fn: users }),
      ],
      box,
    );
    await vi.waitFor(() => expect(box.textContent).toBe("1users"));
    serve(() => actionResult({ type: "success", status: 200, data: "saved" }));
    await client.submit({}, { invalidate: [["stats"]] });
    expect(box.textContent).toBe("2users");
    navigation.clientRouted = false;
    await client.submit({}, { invalidate: ["/api/none", ["stats"]] });
    expect(box.textContent).toBe("3users");
    expect(navigation.invalidate).not.toHaveBeenCalled();
    expect(users).toHaveBeenCalledTimes(1);
    dispose();
  });

  it("never invalidates on its own on MPA pages; an explicit invalidate() still does (TASK-118)", async () => {
    navigation.clientRouted = false;
    serve(() => actionResult({ type: "success", status: 200, data: "saved" }));
    expect(await client.submit({})).toEqual({ type: "success", status: 200, data: "saved" });
    expect(navigation.invalidate).not.toHaveBeenCalled();
    expect(client.actionData()).toBe("saved");
    await client.invalidate();
    expect(navigation.invalidate).toHaveBeenCalledTimes(1);
  });
});

/** What the page could paint: the value at each task boundary, consecutive repeats removed. */
function paint(read: () => number): { stop(): number[] } {
  const frames: number[] = [read()];
  const timer = setInterval(() => frames.push(read()), 0);
  return {
    stop() {
      clearInterval(timer);
      frames.push(read());
      return frames.filter((value, i) => value !== frames[i - 1]);
    },
  };
}

const later = (fn: () => void) =>
  new Promise<void>((resolve) =>
    setTimeout(() => {
      fn();
      resolve();
    }, 5),
  );

describe("optimistic() with submit() (TASK-196)", () => {
  type Optimistic = typeof import("../../core/optimistic.ts");
  type Signals = typeof import("../../core/signal.ts");

  async function load() {
    const { optimistic } = (await import("../../core/optimistic.ts")) as Optimistic;
    const { signal } = (await import("../../core/signal.ts")) as Signals;
    return { optimistic, signal };
  }

  it("SPA: shows the refreshed value after success, with no flicker back", async () => {
    const { optimistic, signal } = await load();
    const likes = signal(10);
    const shown = optimistic(likes);
    // The refresh lands a moment later, as when async components re-run.
    navigation.invalidate.mockImplementation(() => later(() => likes.set(11)));
    serve(() => actionResult({ type: "success", status: 200 }));
    shown.update((n) => n + 1, client.submit({}));
    const frames = paint(shown);
    await vi.waitFor(() => expect(navigation.invalidate).toHaveBeenCalledTimes(1));
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(frames.stop()).toEqual([11]);
  });

  it("SPA: rolls back on fail() and on errors; the caller still sees the rejection", async () => {
    const { optimistic } = await load();
    const shown = optimistic(() => 10);
    serve(() => actionResult({ type: "failure", status: 422, data: {} }, 422));
    const failed = client.submit({});
    shown.update((n) => n + 1, failed);
    expect(shown()).toBe(11);
    expect((await failed).type).toBe("failure");
    await new Promise((resolve) => setTimeout(resolve));
    expect(shown()).toBe(10);

    serve(() => actionResult({ type: "error", status: 500, error: { message: "boom" } }, 500));
    const errored = client.submit({});
    shown.set(99, errored);
    expect(shown()).toBe(99);
    await expect(errored).rejects.toMatchObject({ status: 500 });
    await new Promise((resolve) => setTimeout(resolve));
    expect(shown()).toBe(10);
    expect(navigation.invalidate).not.toHaveBeenCalled();
  });

  it("MPA: an island reading actionData() shows the new value with no flicker back", async () => {
    const { optimistic } = await load();
    navigation.clientRouted = false;
    serve(() =>
      later(() => {}).then(() =>
        actionResult({ type: "success", status: 200, data: { likes: 11 } }),
      ),
    );
    const shown = optimistic(
      () => (client.actionData() as { likes?: number } | undefined)?.likes ?? 10,
    );
    shown.update((n) => n + 1, client.submit({}));
    const frames = paint(shown);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(frames.stop()).toEqual([11]);
    expect(navigation.invalidate).not.toHaveBeenCalled();
  });

  it("MPA: rolls back on fail()", async () => {
    const { optimistic } = await load();
    navigation.clientRouted = false;
    serve(() => actionResult({ type: "failure", status: 400, data: { error: "no" } }, 400));
    const shown = optimistic(() => 10);
    const done = client.submit({});
    shown.update((n) => n + 1, done);
    expect(shown()).toBe(11);
    await done;
    await new Promise((resolve) => setTimeout(resolve));
    expect(shown()).toBe(10);
  });

  it("MPA: invalidate() reloads and never settles, so an overlay holds until the page unloads", async () => {
    vi.resetModules();
    const { navigation: mpa } = await import("./navigation.ts");
    const reload = vi.fn();
    vi.stubGlobal("location", { reload });
    let settled = false;
    void Promise.resolve(mpa.invalidate()).then(() => (settled = true));
    await new Promise((resolve) => setTimeout(resolve, 5));
    expect(reload).toHaveBeenCalledTimes(1);
    expect(settled).toBe(false);
  });
});

/** Answers each fetch when the test calls the returned `answer(index, response)`. */
function held() {
  const answers: Array<(response: Response) => void> = [];
  serve(
    (request) =>
      new Promise((resolve, reject) => {
        answers.push(resolve);
        request.signal.addEventListener("abort", () => reject(request.signal.reason));
      }),
  );
  return (index: number, response: Response) => answers[index]!(response);
}

describe("submission() (decision-51)", () => {
  it("keeps each instance's pending state, result and failure apart, and leaves actionData() alone", async () => {
    const answer = held();
    const first = client.submission();
    const second = client.submission();
    const one = first.submit({ id: "1" }, { action: "?/toggle" });
    const two = second.submit({ id: "2" }, { action: "?/toggle" });
    await vi.waitFor(() => expect(requests).toHaveLength(2));
    expect([first.isSubmitting(), second.isSubmitting(), client.isSubmitting("toggle")]).toEqual([
      true,
      true,
      true,
    ]);
    answer(1, actionResult({ type: "failure", status: 409, data: { message: "taken" } }));
    await two;
    expect([first.isSubmitting(), second.isSubmitting(), client.isSubmitting("toggle")]).toEqual([
      true,
      false,
      true,
    ]);
    expect(second.result()).toEqual({ type: "failure", status: 409, data: { message: "taken" } });
    expect(first.result()).toBeUndefined();
    answer(0, actionResult({ type: "success", status: 200, data: { done: true } }));
    await one;
    expect(first.result()).toEqual({ type: "success", status: 200, data: { done: true } });
    expect(client.isSubmitting("toggle")).toBe(false);
    expect(client.actionData()).toBeUndefined();
  });

  it("supersedes the submission in flight on the same instance, and abort() leaves it idle", async () => {
    const answer = held();
    const handle = client.submission();
    const older = handle.submit({ n: "1" });
    await vi.waitFor(() => expect(requests).toHaveLength(1));
    const newer = handle.submit({ n: "2" });
    await expect(older).rejects.toMatchObject({ name: "AbortError" });
    expect(requests[0]!.signal.aborted).toBe(true);
    expect(handle.isSubmitting()).toBe(true);
    await vi.waitFor(() => expect(requests).toHaveLength(2));
    answer(1, actionResult({ type: "success", status: 200, data: 2 }));
    expect(await newer).toEqual({ type: "success", status: 200, data: 2 });
    expect(handle.result()).toEqual({ type: "success", status: 200, data: 2 });

    const third = handle.submit({ n: "3" });
    await vi.waitFor(() => expect(requests).toHaveLength(3));
    handle.abort();
    expect(handle.isSubmitting()).toBe(false);
    await expect(third).rejects.toMatchObject({ name: "AbortError" });
    expect(requests[2]!.signal.aborted).toBe(true);
    // The last settled result and no error: an abort is not a failure.
    expect(handle.result()).toEqual({ type: "success", status: 200, data: 2 });
    expect(handle.error()).toBeUndefined();
  });

  it("aborts its submission when the component is disposed", async () => {
    held();
    const { createOwner, disposeOwner, runWithOwner } = await import("../../core/internal.ts");
    const owner = createOwner(undefined);
    const handle = runWithOwner(owner, () => client.submission());
    const pending = handle.submit({});
    await vi.waitFor(() => expect(requests).toHaveLength(1));
    disposeOwner(owner);
    await expect(pending).rejects.toMatchObject({ name: "AbortError" });
    expect(handle.isSubmitting()).toBe(false);
  });

  it("puts unexpected errors in error(), without an unhandled rejection; reset() clears", async () => {
    serve(() => actionResult({ type: "error", status: 500, error: { message: "boom" } }, 500));
    const unhandled = vi.fn();
    process.on("unhandledRejection", unhandled);
    const handle = client.submission();
    void handle.submit({});
    await vi.waitFor(() => expect(handle.error()).toBeInstanceOf(fetchModule.FetchError));
    expect(handle.error()).toMatchObject({ status: 500, message: "boom" });
    await new Promise((resolve) => setTimeout(resolve, 10));
    process.off("unhandledRejection", unhandled);
    expect(unhandled).not.toHaveBeenCalled();
    handle.reset();
    expect([handle.error(), handle.result()]).toEqual([undefined, undefined]);
  });

  it("follows redirects through the navigation hook, leaving result() as it was", async () => {
    serve(() => actionResult({ type: "redirect", status: 303, location: "/done" }));
    const handle = client.submission();
    expect(await handle.submit({})).toEqual({ type: "redirect", status: 303, location: "/done" });
    expect(navigation.navigate).toHaveBeenCalledWith("/done");
    expect(handle.result()).toBeUndefined();
  });

  it("SPA pages refresh after a success; MPA pages do not on their own", async () => {
    serve(() => actionResult({ type: "success", status: 200 }));
    await client.submission().submit({});
    expect(navigation.invalidate).toHaveBeenCalledTimes(1);
    navigation.clientRouted = false;
    await client.submission().submit({});
    expect(navigation.invalidate).toHaveBeenCalledTimes(1);
  });

  it("works with optimistic(): rolls back on fail()", async () => {
    const { optimistic } = await import("../../core/optimistic.ts");
    serve(() => actionResult({ type: "failure", status: 400, data: "nope" }));
    const shown = optimistic(() => 10);
    const handle = client.submission();
    shown.update((n) => n + 1, handle.submit({}));
    expect(shown()).toBe(11);
    await vi.waitFor(() => expect(handle.result()?.type).toBe("failure"));
    await vi.waitFor(() => expect(shown()).toBe(10));
  });

  it("posts the submit event of an enhanced form, as submit() does", async () => {
    serve(() => actionResult({ type: "success", status: 200, data: "ok" }));
    const form = render('<form method="post" action="?/like"><button>Like</button></form>');
    const handle = client.submission();
    form.addEventListener("submit", (event) => void handle.submit(event));
    form.querySelector("button")!.click();
    await vi.waitFor(() => expect(handle.result()?.data).toBe("ok"));
    expect(requests[0]!.url).toBe("http://localhost:3000/todos?/like");
  });
});

describe("actionData()", () => {
  it("starts from the data the server embedded after a no-JS post", () => {
    document.head.innerHTML =
      '<script type="application/json" data-l-action>{"saved":true,"at":{"$":"D","v":"1970-01-01T00:00:00.000Z"}}</script>';
    expect(client.actionData()).toEqual({ saved: true, at: new Date(0) });
  });

  it("is undefined without embedded data", () => {
    expect(client.actionData()).toBeUndefined();
  });
});

describe("navigation safety (TASK-166)", () => {
  it("navigates only to http(s) URLs, relative ones included", async () => {
    vi.resetModules();
    const { navigation: mpa, navigationUrl } = await import("./navigation.ts");
    expect(navigationUrl("/todos/1").href).toBe(new URL("/todos/1", document.baseURI).href);
    expect(navigationUrl("https://example.com/a").href).toBe("https://example.com/a");
    for (const href of [
      "javascript:alert(1)",
      " JavaScript:alert(1)",
      "data:text/html,x",
      "vbscript:x",
    ]) {
      expect(() => navigationUrl(href)).toThrow(TypeError);
      // The MPA default (location.assign) refuses it too.
      expect(() => mpa.navigate(href)).toThrow(/only http\(s\) URLs navigate/);
    }
  });

  it("rejects submit() when an action redirects to a javascript: URL", async () => {
    vi.resetModules();
    const fresh = await import("./client.ts");
    serve(() => actionResult({ type: "redirect", status: 303, location: "javascript:alert(1)" }));
    await expect(fresh.submit({})).rejects.toThrow(TypeError);
  });
});

describe("invalidate()", () => {
  it("refreshes through the navigation hook", async () => {
    await client.invalidate();
    expect(navigation.invalidate).toHaveBeenCalledTimes(1);
  });

  it("restores the previous hooks when the installer undoes", async () => {
    const spa = { clientRouted: true, navigate: vi.fn(), invalidate: vi.fn() };
    const undo = client.setClientNavigation(spa);
    await client.invalidate();
    undo();
    await client.invalidate();
    expect(spa.invalidate).toHaveBeenCalledTimes(1);
    expect(navigation.invalidate).toHaveBeenCalledTimes(1);
  });
});

describe("fetchJSON() in the browser", () => {
  it("resolves relative URLs against the document and asks for JSON", async () => {
    serve((request) => Response.json({ url: request.url, accept: request.headers.get("accept") }));
    expect(await fetchModule.fetchJSON("api/items?page=2")).toEqual({
      url: "http://localhost:3000/api/items?page=2",
      accept: "application/json",
    });
    await fetchModule.fetchJSON("/x", { headers: { accept: "application/vnd.api+json" } });
    expect(requests[1]!.headers.get("accept")).toBe("application/vnd.api+json");
  });

  it("throws a FetchError with the parsed error body", async () => {
    serve(() => Response.json({ reason: "gone" }, { status: 404, statusText: "Not Found" }));
    const failure = await fetchModule.fetchJSON("/api/items/9").catch((caught: unknown) => caught);
    expect(failure).toBeInstanceOf(fetchModule.FetchError);
    expect(failure).toMatchObject({
      name: "FetchError",
      status: 404,
      message: "Not Found",
      url: "http://localhost:3000/api/items/9",
      data: { reason: "gone" },
    });
  });
});

describe("submit() against the request handler", () => {
  it("runs page actions end to end", async () => {
    const { handle } = app({
      "src/routes/todos/page.stsx": {
        default: () => "",
        actions: {
          add: async ({ formData }: ActionContext) => ({ title: (await formData()).get("title") }),
          invalid: () => fail(400, { title: "required" }),
          done: () => redirect("/todos/1"),
        },
      },
    });
    serve((request) => handle(request));
    const form = render(
      '<form method="post" action="?/add"><input name="title" value="milk"></form>',
    );
    expect(await client.submit(form)).toEqual({
      type: "success",
      status: 200,
      data: { title: "milk" },
    });
    expect(await client.submit({}, { action: "?/invalid" })).toEqual({
      type: "failure",
      status: 400,
      data: { title: "required" },
    });
    expect(client.actionData()).toEqual({ title: "required" });
    await client.submit({}, { action: "?/done" });
    expect(navigation.navigate).toHaveBeenCalledWith("/todos/1");
  });

  it("runs page actions per submission() instance, rows of one list apart (decision-51)", async () => {
    const { handle } = app({
      "src/routes/todos/page.stsx": {
        default: () => "",
        actions: {
          toggle: async ({ formData }: ActionContext) => {
            const id = (await formData()).get("id");
            return id === "2" ? fail(409, { id, message: "locked" }) : { id, done: true };
          },
        },
      },
    });
    serve((request) => handle(request));
    const rows = ["1", "2"].map(() => client.submission());
    await Promise.all(
      rows.map((row, i) => row.submit({ id: String(i + 1) }, { action: "?/toggle" })),
    );
    expect(rows.map((row) => row.result())).toEqual([
      { type: "success", status: 200, data: { id: "1", done: true } },
      { type: "failure", status: 409, data: { id: "2", message: "locked" } },
    ]);
    expect(client.actionData()).toBeUndefined();
  });
});
