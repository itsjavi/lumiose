// Internal helpers for the copies installed by lumiose ui add. Keep the loading translations
// and the server's document language lookup shared with Spinner.
export { labelLanguage } from "./locale/language.ts";
export { loadingLabel } from "./locale/labels.ts";
export type { Without } from "./without.ts";
export {
  BadgePart,
  Box,
  HeaderPart,
  FooterPart,
  Subheading,
  TextPart,
  Inline,
  type PartProps,
} from "./render.tsx";
