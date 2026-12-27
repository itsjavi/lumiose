// Default accessible labels for @lumiose/ui primitives (TASK-632).
// Kept in one module so translators can inspect every built-in label and so components can
// resolve a BCP 47 language tag (`lang`) when present, falling back to English ("Loading").

/** Default English accessible label announced by `Spinner` when `label` is omitted. */
export const DEFAULT_LOADING_LABEL = "Loading";

const LOADING_BY_LANG: Readonly<Record<string, string>> = {
  en: DEFAULT_LOADING_LABEL,
  es: "Cargando",
  fr: "Chargement",
  de: "Wird geladen",
  it: "Caricamento",
  pt: "Carregando",
  ja: "読み込み中",
  ko: "로딩 중",
  zh: "正在加载",
  ar: "جارٍ التحميل",
};

/**
 * Returns the default loading label for an optional BCP 47 language tag (`"es-ES"` → `"Cargando"`),
 * falling back to English (`"Loading"`). Callers can always override the text through `label`.
 */
export function loadingLabel(lang?: string): string {
  if (!lang) return DEFAULT_LOADING_LABEL;
  const primary = lang.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return LOADING_BY_LANG[primary] ?? DEFAULT_LOADING_LABEL;
}
