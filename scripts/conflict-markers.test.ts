// Tests for scripts/conflict-markers.ts (TASK-656): `node --test scripts/conflict-markers.test.ts`.
import assert from "node:assert/strict";
import { join } from "node:path";
import { describe, it } from "node:test";
import { markersIn, trackedMarkers } from "./conflict-markers.ts";

describe("markersIn", () => {
  it("finds the start and end markers Git writes", () => {
    const text = ["/*", "<<<<<<< HEAD", " * a", "=======", " * b", ">>>>>>> 9a11317 (feat)", " */"];
    assert.deepEqual(markersIn("a.css", text.join("\n")), ["a.css:2", "a.css:6"]);
  });

  it("finds a bare marker at the end of a line", () => {
    assert.deepEqual(markersIn("a.md", "<<<<<<<\n"), ["a.md:1"]);
  });

  it("ignores separators, indented markers and longer runs", () => {
    const text = ["=======", "  <<<<<<< HEAD", "<<<<<<<<", "a >>>>>>> b", "Title", "======="];
    assert.deepEqual(markersIn("a.md", text.join("\n")), []);
  });
});

describe("the repository", () => {
  it("has no conflict markers in tracked files", () => {
    const root = join(import.meta.dirname, "..");
    assert.deepEqual(trackedMarkers(root), []);
  });
});
