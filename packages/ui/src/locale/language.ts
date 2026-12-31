// Keep the runtime out of standalone custom element scripts. They pass their host's
// lang to the same lookup, which reads the document in the browser.
import { isServer } from "lumiose";
import { readContext } from "lumiose/internal/core/owner.ts";

const DOCUMENT_LANGUAGE = Symbol.for("lumiose.documentLanguage");

export function labelLanguage(lang?: string): string | undefined {
  return lang ?? (isServer ? (readContext(DOCUMENT_LANGUAGE, "en") as string) : undefined);
}
