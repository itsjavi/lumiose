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

/** Default English accessible label for `PasswordField.Toggle` when masked. */
export const DEFAULT_SHOW_PASSWORD_LABEL = "Show password";

/** Default English accessible label for `PasswordField.Toggle` when revealed. */
export const DEFAULT_HIDE_PASSWORD_LABEL = "Hide password";

const PASSWORD_BY_LANG: Readonly<Record<string, { show: string; hide: string }>> = {
  en: { show: DEFAULT_SHOW_PASSWORD_LABEL, hide: DEFAULT_HIDE_PASSWORD_LABEL },
  es: { show: "Mostrar contraseña", hide: "Ocultar contraseña" },
  fr: { show: "Afficher le mot de passe", hide: "Masquer le mot de passe" },
  de: { show: "Passwort anzeigen", hide: "Passwort verbergen" },
  it: { show: "Mostra password", hide: "Nascondi password" },
  pt: { show: "Mostrar senha", hide: "Ocultar senha" },
  ja: { show: "パスワードを表示", hide: "パスワードを非表示" },
  ko: { show: "비밀번호 표시", hide: "비밀번호 숨기기" },
  zh: { show: "显示密码", hide: "隐藏密码" },
  ar: { show: "إظهار كلمة المرور", hide: "إخفاء كلمة المرور" },
};

/**
 * Returns the default Show/Hide password labels for an optional BCP 47 language tag,
 * falling back to English (`"Show password"` / `"Hide password"`).
 */
export function passwordLabels(lang?: string): { show: string; hide: string } {
  if (!lang) return PASSWORD_BY_LANG["en"]!;
  const primary = lang.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return PASSWORD_BY_LANG[primary] ?? PASSWORD_BY_LANG["en"]!;
}
