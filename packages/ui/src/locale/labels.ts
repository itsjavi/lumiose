// Default accessible labels for @lumiose/ui primitives (TASK-632, TASK-642).
// Kept in one module so translators can inspect every built-in label and so components can
// resolve a BCP 47 language tag (`lang`) when present, falling back to English.

function lookup<T>(table: Readonly<Record<string, T>>, lang?: string): T {
  lang ??= globalThis.document?.documentElement.lang;
  if (!lang) return table["en"]!;
  const primary = lang.trim().toLowerCase().split(/[-_]/)[0] ?? "";
  return Object.hasOwn(table, primary) ? table[primary]! : table["en"]!;
}

const NO_FILE_BY_LANG: Readonly<Record<string, string>> = {
  en: "No file chosen",
  es: "Ningún archivo seleccionado",
  fr: "Aucun fichier sélectionné",
  de: "Keine Datei ausgewählt",
  it: "Nessun file selezionato",
  pt: "Nenhum arquivo selecionado",
  ja: "ファイルが選択されていません",
  ko: "선택된 파일 없음",
  zh: "未选择文件",
  ar: "لم يتم اختيار ملف",
};

export function noFileLabel(lang?: string): string {
  return lookup(NO_FILE_BY_LANG, lang);
}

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
  return lookup(LOADING_BY_LANG, lang);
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
  return lookup(PASSWORD_BY_LANG, lang);
}

const CLIPBOARD_BY_LANG: Readonly<
  Record<string, { copy: string; copied: string; failed: string }>
> = {
  en: { copy: "Copy", copied: "Copied", failed: "Copy failed" },
  es: { copy: "Copiar", copied: "Copiado", failed: "Error al copiar" },
  fr: { copy: "Copier", copied: "Copié", failed: "Échec de la copie" },
  de: { copy: "Kopieren", copied: "Kopiert", failed: "Kopieren fehlgeschlagen" },
  it: { copy: "Copia", copied: "Copiato", failed: "Copia non riuscita" },
  pt: { copy: "Copiar", copied: "Copiado", failed: "Falha ao copiar" },
  ja: { copy: "コピー", copied: "コピーしました", failed: "コピーに失敗しました" },
  ko: { copy: "복사", copied: "복사됨", failed: "복사 실패" },
  zh: { copy: "复制", copied: "已复制", failed: "复制失败" },
  ar: { copy: "نسخ", copied: "تم النسخ", failed: "فشل النسخ" },
};

/**
 * Returns the default `Clipboard` labels for an optional BCP 47 language tag,
 * falling back to English (`"Copy"` / `"Copied"` / `"Copy failed"`).
 */
export function clipboardLabels(lang?: string): { copy: string; copied: string; failed: string } {
  return lookup(CLIPBOARD_BY_LANG, lang);
}

const COLOR_FIELD_BY_LANG: Readonly<Record<string, { choose: string }>> = {
  en: { choose: "Choose color" },
  es: { choose: "Elegir color" },
  fr: { choose: "Choisir une couleur" },
  de: { choose: "Farbe wählen" },
  it: { choose: "Scegli colore" },
  pt: { choose: "Escolher cor" },
  ja: { choose: "色を選択" },
  ko: { choose: "색상 선택" },
  zh: { choose: "选择颜色" },
  ar: { choose: "اختيار لون" },
};

/**
 * Returns the default `ColorField` label for an optional BCP 47 language tag,
 * falling back to English (`"Choose color"`).
 */
export function colorFieldLabels(lang?: string): { choose: string } {
  return lookup(COLOR_FIELD_BY_LANG, lang);
}

const DATE_FIELD_BY_LANG: Readonly<
  Record<string, { date: string; datetime: string; time: string }>
> = {
  en: { date: "Choose date", datetime: "Choose date and time", time: "Choose time" },
  es: { date: "Elegir fecha", datetime: "Elegir fecha y hora", time: "Elegir hora" },
  fr: {
    date: "Choisir une date",
    datetime: "Choisir la date et l'heure",
    time: "Choisir une heure",
  },
  de: { date: "Datum wählen", datetime: "Datum und Uhrzeit wählen", time: "Uhrzeit wählen" },
  it: { date: "Scegli data", datetime: "Scegli data e ora", time: "Scegli ora" },
  pt: { date: "Escolher data", datetime: "Escolher data e hora", time: "Escolher hora" },
  ja: { date: "日付を選択", datetime: "日時を選択", time: "時刻を選択" },
  ko: { date: "날짜 선택", datetime: "날짜 및 시간 선택", time: "시간 선택" },
  zh: { date: "选择日期", datetime: "选择日期和时间", time: "选择时间" },
  ar: { date: "اختيار تاريخ", datetime: "اختيار التاريخ والوقت", time: "اختيار وقت" },
};

/**
 * Returns the default `DateField` trigger labels for an optional BCP 47 language tag,
 * falling back to English (`"Choose date"` / `"Choose date and time"` / `"Choose time"`).
 */
export function dateFieldLabels(lang?: string): { date: string; datetime: string; time: string } {
  return lookup(DATE_FIELD_BY_LANG, lang);
}

const EDITABLE_BY_LANG: Readonly<Record<string, { edit: string; save: string; cancel: string }>> = {
  en: { edit: "Edit", save: "Save", cancel: "Cancel" },
  es: { edit: "Editar", save: "Guardar", cancel: "Cancelar" },
  fr: { edit: "Modifier", save: "Enregistrer", cancel: "Annuler" },
  de: { edit: "Bearbeiten", save: "Speichern", cancel: "Abbrechen" },
  it: { edit: "Modifica", save: "Salva", cancel: "Annulla" },
  pt: { edit: "Editar", save: "Salvar", cancel: "Cancelar" },
  ja: { edit: "編集", save: "保存", cancel: "キャンセル" },
  ko: { edit: "편집", save: "저장", cancel: "취소" },
  zh: { edit: "编辑", save: "保存", cancel: "取消" },
  ar: { edit: "تعديل", save: "حفظ", cancel: "إلغاء" },
};

/**
 * Returns the default `Editable` action labels for an optional BCP 47 language tag,
 * falling back to English (`"Edit"` / `"Save"` / `"Cancel"`).
 */
export function editableLabels(lang?: string): { edit: string; save: string; cancel: string } {
  return lookup(EDITABLE_BY_LANG, lang);
}

const MARQUEE_BY_LANG: Readonly<Record<string, { pause: string; play: string }>> = {
  en: { pause: "Pause", play: "Play" },
  es: { pause: "Pausar", play: "Reproducir" },
  fr: { pause: "Mettre en pause", play: "Lire" },
  de: { pause: "Pausieren", play: "Abspielen" },
  it: { pause: "Pausa", play: "Riproduci" },
  pt: { pause: "Pausar", play: "Reproduzir" },
  ja: { pause: "一時停止", play: "再生" },
  ko: { pause: "일시정지", play: "재생" },
  zh: { pause: "暂停", play: "播放" },
  ar: { pause: "إيقاف مؤقت", play: "تشغيل" },
};

/**
 * Returns the default `Marquee.Toggle` labels for an optional BCP 47 language tag,
 * falling back to English (`"Pause"` / `"Play"`).
 */
export function marqueeLabels(lang?: string): { pause: string; play: string } {
  return lookup(MARQUEE_BY_LANG, lang);
}

const STEPS_BY_LANG: Readonly<
  Record<string, { completed: string; previous: string; next: string }>
> = {
  en: { completed: "Completed", previous: "Previous", next: "Next" },
  es: { completed: "Completado", previous: "Anterior", next: "Siguiente" },
  fr: { completed: "Terminé", previous: "Précédent", next: "Suivant" },
  de: { completed: "Abgeschlossen", previous: "Zurück", next: "Weiter" },
  it: { completed: "Completato", previous: "Precedente", next: "Successivo" },
  pt: { completed: "Concluído", previous: "Anterior", next: "Próximo" },
  ja: { completed: "完了", previous: "前へ", next: "次へ" },
  ko: { completed: "완료됨", previous: "이전", next: "다음" },
  zh: { completed: "已完成", previous: "上一步", next: "下一步" },
  ar: { completed: "مكتمل", previous: "السابق", next: "التالي" },
};

/**
 * Returns the default `Steps` labels for an optional BCP 47 language tag,
 * falling back to English (`"Completed"` / `"Previous"` / `"Next"`).
 */
export function stepsLabels(lang?: string): { completed: string; previous: string; next: string } {
  return lookup(STEPS_BY_LANG, lang);
}

interface SplitterLabels {
  resize: string;
  panel: string;
  panelFirst?: boolean;
}

const SPLITTER_BY_LANG: Readonly<Record<string, SplitterLabels>> = {
  en: { resize: "Resize", panel: "panel" },
  es: { resize: "Cambiar tamaño de", panel: "panel" },
  fr: { resize: "Redimensionner", panel: "panneau" },
  de: { resize: "Größe ändern", panel: "Bereich", panelFirst: true },
  it: { resize: "Ridimensiona", panel: "pannello" },
  pt: { resize: "Redimensionar", panel: "painel" },
  ja: { resize: "のサイズを変更", panel: "パネル", panelFirst: true },
  ko: { resize: "크기 조절", panel: "패널", panelFirst: true },
  zh: { resize: "调整大小", panel: "面板" },
  ar: { resize: "تغيير حجم", panel: "اللوحة" },
};

/** The action and fallback panel name in a resize handle's accessible name. */
export function splitterLabels(lang?: string): SplitterLabels {
  return lookup(SPLITTER_BY_LANG, lang);
}

const NOTIFICATIONS_BY_LANG: Readonly<Record<string, string>> = {
  en: "Notifications (F6)",
  es: "Notificaciones (F6)",
  fr: "Notifications (F6)",
  de: "Benachrichtigungen (F6)",
  it: "Notifiche (F6)",
  pt: "Notificações (F6)",
  ja: "通知 (F6)",
  ko: "알림 (F6)",
  zh: "通知 (F6)",
  ar: "الإشعارات (F6)",
};

export function notificationsLabel(lang?: string): string {
  return lookup(NOTIFICATIONS_BY_LANG, lang);
}

const REMOVE_BY_LANG: Readonly<Record<string, string>> = {
  en: "Remove",
  es: "Quitar",
  fr: "Supprimer",
  de: "Entfernen",
  it: "Rimuovi",
  pt: "Remover",
  ja: "削除",
  ko: "삭제",
  zh: "移除",
  ar: "إزالة",
};

export function removeLabel(lang?: string): string {
  return lookup(REMOVE_BY_LANG, lang);
}

const BREADCRUMB_BY_LANG: Readonly<Record<string, string>> = {
  en: "Breadcrumb",
  es: "Ruta de navegación",
  fr: "Fil d’Ariane",
  de: "Brotkrumennavigation",
  it: "Percorso di navigazione",
  pt: "Trilha de navegação",
  ja: "パンくずリスト",
  ko: "이동 경로",
  zh: "面包屑导航",
  ar: "مسار التنقل",
};

export function breadcrumbLabel(lang?: string): string {
  return lookup(BREADCRUMB_BY_LANG, lang);
}

const PAGINATION_BY_LANG: Readonly<Record<string, string>> = {
  en: "Pagination",
  es: "Paginación",
  fr: "Pagination",
  de: "Seitennavigation",
  it: "Paginazione",
  pt: "Paginação",
  ja: "ページ送り",
  ko: "페이지 탐색",
  zh: "分页",
  ar: "التنقل بين الصفحات",
};

export function paginationLabel(lang?: string): string {
  return lookup(PAGINATION_BY_LANG, lang);
}

const JUMP_TO_BOTTOM_BY_LANG: Readonly<Record<string, string>> = {
  en: "Jump to bottom",
  es: "Ir al final",
  fr: "Aller en bas",
  de: "Zum Ende springen",
  it: "Vai in fondo",
  pt: "Ir para o fim",
  ja: "一番下へ移動",
  ko: "맨 아래로 이동",
  zh: "跳到底部",
  ar: "الانتقال إلى الأسفل",
};

export function jumpToBottomLabel(lang?: string): string {
  return lookup(JUMP_TO_BOTTOM_BY_LANG, lang);
}

const TOGGLE_PANEL_BY_LANG: Readonly<Record<string, string>> = {
  en: "Toggle panel",
  es: "Mostrar u ocultar panel",
  fr: "Afficher ou masquer le panneau",
  de: "Bereich ein- oder ausblenden",
  it: "Mostra o nascondi pannello",
  pt: "Mostrar ou ocultar painel",
  ja: "パネルの表示を切り替え",
  ko: "패널 표시 전환",
  zh: "切换面板",
  ar: "إظهار اللوحة أو إخفاؤها",
};

export function togglePanelLabel(lang?: string): string {
  return lookup(TOGGLE_PANEL_BY_LANG, lang);
}

const NUMBER_FIELD_BY_LANG: Readonly<Record<string, { increase: string; decrease: string }>> = {
  en: { increase: "Increase", decrease: "Decrease" },
  es: { increase: "Aumentar", decrease: "Disminuir" },
  fr: { increase: "Augmenter", decrease: "Diminuer" },
  de: { increase: "Erhöhen", decrease: "Verringern" },
  it: { increase: "Aumenta", decrease: "Diminuisci" },
  pt: { increase: "Aumentar", decrease: "Diminuir" },
  ja: { increase: "増やす", decrease: "減らす" },
  ko: { increase: "늘리기", decrease: "줄이기" },
  zh: { increase: "增加", decrease: "减少" },
  ar: { increase: "زيادة", decrease: "إنقاص" },
};

export function numberFieldLabels(lang?: string): { increase: string; decrease: string } {
  return lookup(NUMBER_FIELD_BY_LANG, lang);
}
