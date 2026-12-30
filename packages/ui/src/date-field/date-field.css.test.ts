// The trigger gives way to Firefox's own picker button, and to nothing else. Safari on macOS also
// lacks `::-webkit-calendar-picker-indicator`, but draws no button of its own, and no browser in CI
// behaves like it (Playwright's WebKit has the indicator), so this pins the condition.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("./date-field.css", import.meta.url), "utf8");

describe("date-field.css", () => {
  it("hides the trigger only in Firefox, not wherever the WebKit indicator is missing", () => {
    const rule =
      /@supports ([^{]+)\{\s*lu-date-field > button\[data-action="picker"\]\s*\{\s*display: none;/.exec(
        css,
      );
    expect(rule?.[1]).toContain("(-moz-appearance: none)");
    expect(rule?.[1]).toContain("not selector(::-webkit-calendar-picker-indicator)");
  });
});
