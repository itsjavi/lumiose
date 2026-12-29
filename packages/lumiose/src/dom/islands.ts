// The island loader (owner: Spark; spec §7.2, §7.4, decision-9). `lumiose/dom/loader` runs it with
// the app's island manifest; it is split out so tests can pass a manifest of their own.
//
// - Records: `<script type="application/json" data-l-islands>` holds the records of the islands
//   in its chunk (`{ id, ref, strategy, props, value?, slots?, awaits?, idPrefix? }`) and `{ id, awaits }`
//   additions for islands whose content streamed later. A MutationObserver picks up each script
//   as the stream arrives; one TreeWalker pass over comments then finds `<!--l:ID-->` and
//   `<!--/l:ID-->` for the new records.
// - Triggers: `load` and `only` at once, `idle` on `requestIdleCallback` (with a 2 s timeout:
//   a main thread that never idles, or a headless browser that schedules no idle periods, must not
//   leave the island inert), `visible` when the first
//   element of the range intersects the viewport (the value is the `rootMargin`), `media` when the
//   query matches. An island whose range still holds a streamed `<Suspense>` placeholder waits
//   for its content (and the await records sent with it).
// - Payload: a chunk's `<script type="application/json" data-l-payload>` comes before its records;
//   it holds the server values of scoped states (./state.ts), read in document order, so they are
//   in place before the chunk's islands hydrate.
// - Hydration: the component comes from the manifest (`ref` → lazy import), then `hydrate()`.
//   A chunk that fails to load or a hydration that throws is reported (./report.ts), and the
//   events the island caught are dispatched again so their default actions run; a failed load is
//   retried on the next interaction, a failed hydration leaves the server HTML (TASK-305).
// - Events: `click`, `input`, `submit` and `keydown` targeting an island that is not hydrated yet
//   are stopped (clicks and submits also held back), hydrate it at once, and are dispatched again
//   on their target afterwards; an `input` first restores the value typed meanwhile. An island
//   with caught events keeps holding new ones until it has dispatched them, a task after
//   hydration, so every event runs in the order it came (TASK-508). One that cannot be
//   dispatched again is reported without stopping the others (TASK-534).
// - Dev: with the in-page inspector on, each step reaches its registry (../core/devtools.ts).
import type { Component } from "../contract/client.ts";
import { islandState } from "./devtools.ts";
import { decodeData } from "../server/serialize.ts";
import { DEV, INSPECTED } from "./dev.ts";
import { hydrate } from "./hydrate.ts";
import { INSTRUMENTED, instrument, islandRefs } from "./instrument.ts";
import { reportError } from "./report.ts";
import { receivePayload, type Payload } from "./state.ts";

/** `client:idle`: the latest moment an idle island hydrates, in ms, when the browser never idles. */
export const IDLE_TIMEOUT = 2000;

/** Dev: re-renders the hydrated instances of an edited island module; false when it cannot. */
type HotSwap = (module: string, exports: unknown) => boolean;

/** Island ref (`/src/Counter.stsx#Counter`) → import of the component (`virtual:lumiose/islands`). */
export type IslandManifest = Record<string, () => Promise<unknown>>;

interface Island {
  id: number;
  ref: string;
  strategy: string;
  props: unknown;
  value?: string;
  slots?: string[];
  awaits?: Record<string, unknown>;
  idPrefix?: string;
  /** The range markers, once found. */
  s?: Comment;
  e?: Comment;
  /**
   * Undefined until armed, then 0 (armed), 1 (loading, or hydrated with caught events still to
   * dispatch) and 2 (hydrated).
   */
  g?: number;
  /** Waiting for streamed content inside its range. */
  w?: boolean;
  /** Events caught before hydration, with their target's value at the time. */
  q?: [Event, unknown][];
  /** Dev: disposes the hydrated island (for a hot swap). */
  x?: () => void;
}

/**
 * Starts the loader on the current document. Returns `scan`, which reads records added since
 * (the loader observes the document only while it is loading).
 */
export function loadIslands(manifest: IslandManifest): () => void {
  const islands: Record<number, Island> = {};
  if (DEV) {
    // Hot swap (TASK-147): an edited island module re-renders its hydrated instances on the client
    // from their serialized props; the page and other islands keep their state. False makes the
    // module's accept handler fall back to a reload.
    const hot = ((globalThis as Record<symbol, HotSwap[]>)[Symbol.for("lumiose.hot")] ??= []);
    hot.push((module, exports) => {
      let swapped = false;
      for (const id in islands) {
        const island = islands[id]!;
        if (island.g !== 2 || !island.ref.startsWith(`${module}#`)) continue;
        const component = (exports as Record<string, unknown>)[island.ref.slice(module.length + 1)];
        if (typeof component !== "function") return false;
        island.x?.();
        while (island.s!.nextSibling !== island.e) (island.s!.nextSibling as ChildNode).remove();
        if (import.meta.env?.DEV && INSPECTED) islandState(island, "hydrating");
        island.x = hydrate(
          component as Component<object>,
          decodeData(island.props) as object,
          island.s!,
          island.e!,
          island.awaits,
          island.slots,
          true,
          island.idPrefix,
        );
        if (import.meta.env?.DEV && INSPECTED) islandState(island, "hydrated");
        swapped = true;
      }
      return swapped;
    });
  }

  const scan = (): void => {
    let added = false;
    for (const script of document.querySelectorAll(
      "script[data-l-islands],script[data-l-payload]",
    )) {
      if ((script as { $$l?: boolean }).$$l) {
        continue;
      }
      let records: Island[] | Payload;
      try {
        records = JSON.parse(script.textContent!);
      } catch {
        // Not fully parsed yet: the next mutation retries.
        continue;
      }
      (script as { $$l?: boolean }).$$l = added = true;
      if (!Array.isArray(records)) {
        receivePayload(records);
        continue;
      }
      for (const record of records) {
        const known = islands[record.id];
        if (known === undefined) {
          islands[record.id] = record;
        } else {
          Object.assign((known.awaits ??= {}), record.awaits);
        }
      }
    }
    if (added) {
      find();
    } else {
      for (const id in islands) {
        const island = islands[id]!;
        if (island.w) {
          island.w = false;
          go(island);
        }
      }
    }
  };

  const find = (): void => {
    const walker = document.createTreeWalker(document, 128);
    for (let c: Comment | null; (c = walker.nextNode() as Comment | null) !== null;) {
      const match = /^(\/?)l:(\d+)$/.exec(c.data);
      const island = match === null ? undefined : islands[+match[2]!];
      if (island !== undefined) {
        island[match![1] ? "e" : "s"] = c;
      }
    }
    for (const id in islands) {
      const island = islands[id]!;
      if (island.w) {
        island.w = false;
        go(island);
      } else if (island.e !== undefined && island.g === undefined) {
        arm(island);
      }
    }
  };

  const arm = (island: Island): void => {
    island.g = 0;
    if (import.meta.env?.DEV && INSPECTED) islandState(island, "waiting");
    const value = island.value;
    const start = (): void => go(island);
    switch (island.strategy) {
      case "visible": {
        let el = island.s!.nextSibling!;
        while (el !== island.e && el.nodeType !== 1) {
          el = el.nextSibling!;
        }
        const observer = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              observer.disconnect();
              start();
            }
          },
          { rootMargin: value },
        );
        observer.observe(el === island.e ? island.s!.parentElement! : (el as Element));
        break;
      }
      case "idle":
        if (typeof requestIdleCallback === "function") {
          requestIdleCallback(start, { timeout: IDLE_TIMEOUT });
        } else {
          setTimeout(start);
        }
        break;
      case "media": {
        const query = matchMedia(value!);
        const check = (): void => {
          if (query.matches) {
            query.removeEventListener("change", check);
            start();
          }
        };
        query.addEventListener("change", check);
        check();
        break;
      }
      default:
        start();
    }
  };

  /**
   * Whether the range still holds a streamed `<Suspense>` placeholder: `<?start name="…">` parses
   * as a processing instruction where the browser patches natively (Chromium), else as a comment.
   */
  const streaming = (island: Island): boolean => {
    // SHOW_PROCESSING_INSTRUCTION | SHOW_COMMENT
    const walker = document.createTreeWalker(island.s!.parentNode!, 192);
    walker.currentNode = island.s!;
    for (let c: Node | null; (c = walker.nextNode()) !== island.e && c !== null;) {
      if (
        (c as ProcessingInstruction).target === "start" ||
        (c as Comment).data.startsWith("?start")
      ) {
        return true;
      }
    }
    return false;
  };

  const go = (island: Island): void => {
    if (island.g || !island.s?.isConnected || !island.e?.isConnected) {
      return;
    }
    if (streaming(island)) {
      island.w = true;
      return;
    }
    island.g = 1;
    if (import.meta.env?.DEV && INSPECTED) islandState(island, "loading");
    const load = manifest[island.ref];
    if (DEV && load === undefined) {
      throw new Error(`Lumiose: the island ${island.ref} is missing from virtual:lumiose/islands.`);
    }
    // What the island becomes if this fails: 0 (armed) while the module loads, so the next
    // interaction loads it again (a deploy replaced the chunk, a network error); 2 once it loaded,
    // since a component that throws would throw again (the island stays server HTML).
    let failed = 0;
    const start = (): Promise<void> =>
      load!().then((component) => {
        failed = 2;
        if (import.meta.env?.DEV && INSPECTED) islandState(island, "hydrating");
        // A component marked `$$fresh` renders on the client instead of claiming the server's nodes
        // (an SPA root that renders another view than the server did, app/router/router.ts).
        const fresh = (component as { $$fresh?: true }).$$fresh === true;
        if (fresh) {
          while (island.s!.nextSibling !== island.e) (island.s!.nextSibling as ChildNode).remove();
        }
        const dispose = hydrate(
          component as Component<object>,
          decodeData(island.props) as object,
          island.s!,
          island.e!,
          fresh ? {} : (island.awaits ??= {}),
          island.slots,
          fresh || island.strategy === "only",
          island.idPrefix,
        );
        if (DEV) island.x = dispose;
        if (import.meta.env?.DEV && INSPECTED) islandState(island, "hydrated");
        if (island.q === undefined) {
          island.g = 2;
        } else {
          // Replayed awaits resolve in microtasks: dispatch caught events once they rendered. Until
          // then the island keeps holding events, so one that arrives meanwhile (a key pressed
          // after the click that started hydration) runs after those caught before it (TASK-508).
          setTimeout(() => {
            island.g = 2;
            replay(island);
          });
        }
        // Islands inside slots this island inserted are in the document now.
        for (const id in islands) {
          if (islands[id]!.e === undefined) {
            return find();
          }
        }
      });
    if (INSTRUMENTED) islandRefs.set(island.s!, island.ref);
    (INSTRUMENTED ? instrument("hydrate", { island: island.ref }, start) : start()).catch(
      (error: unknown) => {
        reportError(error, { phase: "hydrate", island: island.ref });
        if (import.meta.env?.DEV && INSPECTED) islandState(island, "failed", error);
        // The caught events are dispatched again, unintercepted, so their default actions run (a
        // link navigates, a form submits).
        island.g = 2;
        replay(island);
        island.g = failed;
      },
    );
  };

  const replay = (island: Island): void => {
    const queue = island.q ?? [];
    island.q = undefined;
    for (const [event, value] of queue) {
      const target = event.target as HTMLInputElement & HTMLFormElement;
      // One event that cannot run again (a submitter no longer in its form, a file input whose
      // files changed meanwhile) is reported; the events after it still run, in order (TASK-534).
      try {
        if (event.type === "submit") {
          target.requestSubmit((event as SubmitEvent).submitter);
        } else {
          // Only a value that changed is restored: a file input's cannot be set.
          if (event.type === "input" && value !== target.value) {
            target.value = value as string;
          }
          target.dispatchEvent(new (event.constructor as typeof Event)(event.type, event));
        }
      } catch (error) {
        reportError(error, { phase: "hydrate", island: island.ref });
      }
    }
  };

  const contains = (island: Island, target: Node): boolean => {
    // `node` runs out when the range left the document (removed by a parent's render).
    for (let node = island.s!.nextSibling; node && node !== island.e; node = node.nextSibling) {
      if (node.contains(target)) {
        return true;
      }
    }
    return false;
  };

  for (const type of ["click", "input", "submit", "keydown"]) {
    document.addEventListener(
      type,
      (event) => {
        for (const id in islands) {
          const island = islands[id]!;
          if (island.g !== 2 && island.e !== undefined && contains(island, event.target as Node)) {
            (island.q ??= []).push([event, (event.target as HTMLInputElement).value]);
            if (type === "click" || type === "submit") {
              event.preventDefault();
            }
            event.stopImmediatePropagation();
            go(island);
            return;
          }
        }
      },
      true,
    );
  }

  scan();
  if (document.readyState === "loading") {
    const observer = new MutationObserver(scan);
    observer.observe(document, { childList: true, subtree: true });
    document.addEventListener("DOMContentLoaded", () => {
      observer.disconnect();
      scan();
    });
  }
  return scan;
}
