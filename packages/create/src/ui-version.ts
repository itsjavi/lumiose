// The standalone generator runs before the app has node_modules. Freeze just the files
// of "lumiose ui add button card" and optional typography with the matching UI version when packing create-lumiose.
import { writeFileSync } from "node:fs";
import {
  componentsJson,
  DEFAULT_UI_DIR,
  installedItems,
  selectItems,
  uiCss,
} from "@lumiose/cli/internal/ui/index.ts";

const source = installedItems(import.meta.dirname);
const files = selectItems(source, ["button", "card"]).flatMap((item) => item.files);
const styles = files.map((file) => file.name).filter((name) => name.endsWith(".css"));

export const uiVersion = source.version;
export const uiFiles: Record<string, string> = {
  "components.json": JSON.stringify(componentsJson("#/components/ui"), null, 2) + "\n",
  [`${DEFAULT_UI_DIR}/ui.css`]: uiCss(undefined, styles, styles),
  ...Object.fromEntries(files.map(({ name, content }) => [`${DEFAULT_UI_DIR}/${name}`, content])),
};

// Include the opt-in text styles only for --theme. Store the delta so the packed
// generator doesn't need to ship the same starter components twice.
const typography = source.items.find((item) => item.name === "typography")!;
const themeStyles = [...styles, ...typography.files.map(({ name }) => name)];
export const themeFiles: Record<string, string> = {
  [`${DEFAULT_UI_DIR}/ui.css`]: uiCss(undefined, themeStyles, themeStyles),
  ...Object.fromEntries(
    typography.files.map(({ name, content }) => [`${DEFAULT_UI_DIR}/${name}`, content]),
  ),
};

if (import.meta.main) {
  writeFileSync(
    new URL("../dist/ui-version.js", import.meta.url),
    `export const uiVersion = ${JSON.stringify(uiVersion)};\nexport const uiFiles = ${JSON.stringify(uiFiles)};\nexport const themeFiles = ${JSON.stringify(themeFiles)};\n`,
  );
}
