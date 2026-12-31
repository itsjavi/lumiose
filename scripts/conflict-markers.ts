// Finds merge-conflict markers left in tracked files (TASK-656). A resolved conflict once shipped
// its `<<<<<<<` and `>>>>>>>` lines inside a CSS comment, where nothing else noticed them.
// `node --test scripts/conflict-markers.test.ts` (part of `pnpm check` and CI) fails on any.
import { execFileSync } from "node:child_process";

/**
 * A conflict marker line: `<<<<<<<` or `>>>>>>>` at the start of a line, then a space or the end
 * of the line. Git writes them there; the `=======` separator alone is too common in prose to
 * count.
 */
export const MARKER = /^(?:<{7}|>{7})(?: |$)/;

/** The `path:line` of every marker in `text`. */
export function markersIn(path: string, text: string): string[] {
  return text
    .split("\n")
    .flatMap((line, index) => (MARKER.test(line) ? [`${path}:${index + 1}`] : []));
}

/** Every marker in the files Git tracks under `root`, as `path:line`. */
export function trackedMarkers(root: string): string[] {
  try {
    // -I skips binary files; the pattern is the one MARKER matches.
    const out = execFileSync("git", ["grep", "-nIE", "^(<{7}|>{7})( |$)", "--", "."], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return out
      .split("\n")
      .filter(Boolean)
      .map((line) => line.split(":").slice(0, 2).join(":"));
  } catch (error) {
    // git grep exits 1 when nothing matches.
    if ((error as { status?: number }).status === 1) return [];
    throw error;
  }
}
