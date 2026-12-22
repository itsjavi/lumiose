// The page payload in the browser: scoped states get the server's values (./state.ts).
import { afterEach, describe, expect, it } from "vitest";
import { defineState, store } from "../core/index.ts";
import { resetStates } from "../core/state.ts";
import { receivePayload } from "./state.ts";

afterEach(() => resetStates());

/** A state as @lumiose/vite leaves it in a client module. */
const state = <T extends object>(id: string, value: () => T) =>
  Object.assign(
    defineState(() => store(value())),
    { $$id: id },
  );

describe("receivePayload", () => {
  it("replaces the keys of stores, objects and arrays", () => {
    const prefs = state("prefs", () => ({ old: 1 }) as Record<string, unknown>);
    const list = state("list", () => [1, 2, 3]);
    receivePayload({ s: { prefs: { "": { theme: "dark" } }, list: { "": [4] } } });
    expect(prefs()).toEqual({ theme: "dark" });
    expect(list()).toEqual([4]);
  });

  it("ignores a __proto__ key of the data", () => {
    const prefs = state("data", () => ({}) as Record<string, unknown>);
    receivePayload(JSON.parse('{"s":{"data":{"":{"a":1,"__proto__":{"x":1}}}}}'));
    expect(prefs().a).toBe(1);
    expect(prefs().x).toBeUndefined();
  });
});
