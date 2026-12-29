// A number field's values as text and back, shared by the component (server HTML, islands) and its
// script: `Intl.NumberFormat` writes them, and `parseNumber` reads what a person typed in the same
// locale and format (grouping, the decimal sign, the locale's digits, a currency, a percent sign).
import { digitValue } from "../locale/digits.ts";

/**
 * The formatter for `format` (`Intl.NumberFormat` options) and `locale`. Options the browser
 * refuses (`{"style":"currency"}` without a currency) are left out, and then an invalid locale,
 * so the field still works (TASK-473, L12); the server falls back the same way.
 */
export function formatter(
  format: Intl.NumberFormatOptions | undefined,
  locale: Intl.LocalesArgument | null | undefined,
): Intl.NumberFormat {
  try {
    return new Intl.NumberFormat(locale ?? undefined, format);
  } catch {
    try {
      return new Intl.NumberFormat(locale ?? undefined);
    } catch {
      return new Intl.NumberFormat();
    }
  }
}

/** `value` as the field shows it: `""` for no value. */
export function formatNumber(value: number | null, numbers: Intl.NumberFormat): string {
  return value === null || !Number.isFinite(value) ? "" : numbers.format(value);
}

/** The signs `numbers` writes: its decimal/group signs, literals, exponent separator, and digits 0–9. */
function signs(numbers: Intl.NumberFormat) {
  const { locale, numberingSystem, notation } = numbers.resolvedOptions();
  const plain = new Intl.NumberFormat(locale, { numberingSystem, useGrouping: false });
  const parts = numbers.formatToParts(12345.5);
  const decimal =
    parts.find((part) => part.type === "decimal")?.value ??
    plain.formatToParts(1.5).find((part) => part.type === "decimal")?.value ??
    ".";
  const group = parts.find((part) => part.type === "group")?.value ?? "";
  const literals = new Set<string>();
  for (const sample of [1, 2]) {
    for (const part of numbers.formatToParts(sample)) {
      if (part.type === "currency" || part.type === "unit" || part.type === "percentSign") {
        const value = part.value.trim();
        if (value) literals.add(value);
      }
    }
  }
  let exponent = "";
  if (notation === "scientific" || notation === "engineering") {
    exponent =
      numbers.formatToParts(1e3).find((part) => part.type === "exponentSeparator")?.value ?? "";
  }
  const digits = new Map<string, string>();
  for (let digit = 0; digit <= 9; digit++) digits.set(plain.format(digit), String(digit));
  return {
    decimal,
    group,
    exponent,
    literals: [...literals].sort((a, b) => b.length - a.length),
    digits,
  };
}

const MINUS = /^[-−﹣－]$/;
const GROUP_SPACE = /[\s'\u2019\u02BC\u00A0\u202F]/;

/**
 * The number in `text`, as typed in `numbers`' locale and format: `null` when it is empty, `NaN`
 * when it holds no number. Grouping, currency and unit signs and spaces are skipped; the locale's
 * decimal sign (or an unambiguous `.`/`,`) marks the fraction; scientific notation (`1.5E3`,
 * `1.5e-3`) is parsed; a leading/trailing minus sign or accounting parentheses make it negative
 * without treating hyphens inside currency or unit names as signs; with the percent style,
 * `50 %` is `0.5`.
 */
export function parseNumber(text: string, numbers: Intl.NumberFormat): number | null {
  const trimmed = text.replaceAll(/[\u200E\u200F\u061C]/g, "").trim();
  if (trimmed === "") return null;
  const { decimal, group, exponent, literals, digits } = signs(numbers);
  const accounting = /^\(.*\)$/.test(trimmed);
  let work = accounting ? trimmed.slice(1, -1).trim() : trimmed;
  for (const literal of literals) {
    if (work.includes(literal)) work = work.replaceAll(literal, " ");
  }
  // Normalize locale and Unicode digits (full-width `１`, `٤`, `४`) to ASCII 0–9 first (M34).
  let ascii = "";
  for (const char of work) {
    if (/\d/.test(char)) ascii += char;
    else if (digits.has(char)) ascii += digits.get(char);
    else if (digitValue(char) !== undefined) ascii += String(digitValue(char));
    else ascii += char;
  }

  // Split optional scientific exponent from the end (requires a digit before it and digits after).
  let expPart = "";
  const expPattern =
    exponent && exponent !== "e" && exponent !== "E"
      ? `(?:${exponent.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}|[eE])`
      : "[eE]";
  const expMatch = new RegExp(`(\\d)\\s*${expPattern}([+\\-−﹣－]?\\d+)\\s*$`).exec(ascii);
  if (expMatch) {
    const rawExp = expMatch[2]!.replace(/[−﹣－]/g, "-");
    expPart = `e${rawExp}`;
    ascii = ascii.slice(0, expMatch.index + 1);
  }

  // Detect negative sign without tripping on hyphens inside alphabetic words (e.g. `US-Dollar`).
  let negative = accounting;
  if (!negative) {
    for (let i = 0; i < ascii.length; i++) {
      const char = ascii[i]!;
      if (!MINUS.test(char)) continue;
      const prev = i > 0 ? ascii[i - 1]! : "";
      const next = i + 1 < ascii.length ? ascii[i + 1]! : "";
      const betweenLetters = /\p{L}/u.test(prev) && /\p{L}/u.test(next);
      if (!betweenLetters) {
        negative = true;
        break;
      }
    }
  }

  // Choose the decimal separator in the mantissa.
  const dotCount = (ascii.match(/\./g) ?? []).length;
  const commaCount = (ascii.match(/,/g) ?? []).length;
  let decChar = decimal;
  if (dotCount > 0 && commaCount > 0) {
    const lastDot = ascii.lastIndexOf(".");
    const lastComma = ascii.lastIndexOf(",");
    decChar = lastDot > lastComma ? "." : ",";
  } else if (ascii.includes(decimal)) {
    decChar = decimal;
  } else {
    const candidates = decimal === "." ? [","] : decimal === "," ? ["."] : [".", ","];
    for (const alt of candidates) {
      const altCount = alt === "." ? dotCount : commaCount;
      if (altCount === 1) {
        const altPos = ascii.indexOf(alt);
        const beforeAlt = ascii.slice(0, altPos);
        const hasOtherGroup = /\d[\s'\u2019\u02BC\u00A0\u202F]+\d/.test(beforeAlt);
        if (alt !== group || hasOtherGroup) {
          decChar = alt;
          break;
        }
      }
    }
  }

  let normalized = "";
  let fraction = false;
  for (const char of ascii) {
    if (/\d/.test(char)) normalized += char;
    else if (char === decChar && !fraction) {
      normalized += ".";
      fraction = true;
    } else if (GROUP_SPACE.test(char) || char === "." || char === "," || char === group) {
      // Grouping separator or whitespace.
    }
  }
  if (!/\d/.test(normalized)) return Number.NaN;
  const value = Number(`${negative ? "-" : ""}${normalized}${expPart}`);
  return numbers.resolvedOptions().style === "percent" ? value / 100 : value;
}
