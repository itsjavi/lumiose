// @lumiose/ui releases independently. Use its workspace version when running from source,
// and embed it at build time so the standalone CLI never needs the UI package installed.
import { writeFileSync } from "node:fs";
import uiPackage from "@lumiose/ui/package.json" with { type: "json" };

export const uiVersion = uiPackage.version;

if (import.meta.main) {
  writeFileSync(
    new URL("../dist/ui-version.js", import.meta.url),
    `export const uiVersion = ${JSON.stringify(uiVersion)};\n`,
  );
}
