// The English defaults of @lumiose/ui (TASK-456, L37): each one the components use is listed in
// docs/README.md's Localisation section, so a translation knows what to override.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const root = join(import.meta.dirname, "..");
const read = (path: string) => readFileSync(join(root, path), "utf8");

const DEFAULTS = [
  "Notifications (F6)",
  "Remove",
  "No file chosen",
  "Increase",
  "Decrease",
  "Loading",
  "Breadcrumb",
  "Pagination",
  "Previous",
  "Next",
  "Show password",
  "Hide password",
  "Choose date",
  "Choose date and time",
  "Choose time",
  "Choose color",
  "Copy",
  "Copied",
  "Copy failed",
  "Edit",
  "Save",
  "Cancel",
  "Completed",
  "Pause",
  "Play",
  "Jump to bottom",
  "Toggle panel",
];

describe("English defaults", () => {
  const localisation = read("docs/README.md").split("## Localisation")[1]!.split("\n## ")[0]!;

  const labels = read("src/locale/labels.ts");

  it.each(DEFAULTS)("%s is in the label table and the docs", (text) => {
    expect(labels).toContain(`"${text}"`);
    expect(localisation).toContain(`"${text}"`);
  });
});
