// Angle math and degree formatting shared by AngleSlider (server HTML, islands) and its client
// script (`angle-slider.script.ts`). Must not import `lumiose`.

const DEFAULT_STEP = 1;
const DEFAULT_LARGE_STEP = 15;
const FULL_CIRCLE = 360;
const EPSILON = 1e-9;

/** Returns a positive finite step, falling back to `1`. */
export function normalizeStep(step: number | null | undefined): number {
  return typeof step === "number" && Number.isFinite(step) && step > 0 ? step : DEFAULT_STEP;
}

/** Returns a positive finite large step, falling back to `15`. */
export function normalizeLargeStep(largeStep: number | null | undefined): number {
  return typeof largeStep === "number" && Number.isFinite(largeStep) && largeStep > 0
    ? largeStep
    : DEFAULT_LARGE_STEP;
}

/** Count decimal places of a finite number (including scientific notation like `1e-5`). */
function precisionOf(n: number): number {
  if (!Number.isFinite(n)) return 0;
  const text = String(n).toLowerCase();
  const [mantissa = "", expPart] = text.split("e");
  const dot = mantissa.indexOf(".");
  const fractionDigits = dot === -1 ? 0 : mantissa.length - dot - 1;
  const exp = expPart ? Number.parseInt(expPart, 10) : 0;
  return Math.max(0, fractionDigits - exp);
}

/** Rounds floating-point noise at the precision of `step` and eliminates `-0`. */
function cleanFloat(value: number, step: number): number {
  const digits = Math.min(10, precisionOf(step));
  const rounded = digits === 0 ? Math.round(value) : Number(value.toFixed(digits));
  return rounded === 0 ? 0 : rounded;
}

/**
 * Normalizes an angle in degrees modulo 360 into `[0, 360)`, snapped cleanly to `step` without
 * `-0` or floating-point noise (e.g. `360 -> 0`, `-1 -> 359`).
 */
export function normalizeAngle(value: number, step = DEFAULT_STEP): number {
  if (!Number.isFinite(value)) return 0;
  const s = normalizeStep(step);
  const mod = ((value % FULL_CIRCLE) + FULL_CIRCLE) % FULL_CIRCLE;
  const snapped = cleanFloat(Math.round(mod / s) * s, s);
  const wrapped = cleanFloat(((snapped % FULL_CIRCLE) + FULL_CIRCLE) % FULL_CIRCLE, s);
  return wrapped >= FULL_CIRCLE - EPSILON || wrapped === 0 ? 0 : wrapped;
}

/**
 * The highest valid angle step strictly below `360` (used for `End` and `aria-valuemax`):
 * `359` for `step=1`, `345` for `step=15`, `359.5` for `step=0.5`, `0` when `step >= 360`.
 */
export function lastStep(step = DEFAULT_STEP): number {
  const s = normalizeStep(step);
  if (s >= FULL_CIRCLE) return 0;
  const count = Math.floor((FULL_CIRCLE - EPSILON) / s);
  const result = cleanFloat(count * s, s);
  return result >= FULL_CIRCLE ? 0 : result;
}

/**
 * Computes the clockwise angle in degrees (`0` at 12 o'clock, `90` at 3 o'clock, `180` at 6
 * o'clock, `270` at 9 o'clock) from a pointer coordinate relative to a control box, snapped to
 * `step` modulo 360. Returns `null` when the pointer lands on the exact center.
 */
export function angleFromPoint(
  clientX: number,
  clientY: number,
  rect: Pick<DOMRectReadOnly, "left" | "top" | "width" | "height">,
  step = DEFAULT_STEP,
): number | null {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const dx = clientX - cx;
  const dy = clientY - cy;
  if (dx === 0 && dy === 0) return null;
  const raw = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  return normalizeAngle(raw, step);
}

/** Marker relation to the current angle (`at-value`, `under-value`, or `over-value`). */
export function markerState(
  markerValue: number,
  currentValue: number,
): "at-value" | "under-value" | "over-value" {
  if (markerValue === currentValue) return "at-value";
  return markerValue < currentValue ? "under-value" : "over-value";
}

const DEFAULT_DEGREE_FORMAT: Intl.NumberFormatOptions = {
  style: "unit",
  unit: "degree",
  unitDisplay: "narrow",
};

/**
 * Formats an angle using `format` (`Intl.NumberFormat` options as JSON) and `locale`.
 * Defaults to narrow degrees (`45°`) and falls back gracefully if options or locale are invalid.
 */
export function formatAngle(value: number, format: string | null, locale: string | null): string {
  let options: Intl.NumberFormatOptions | undefined;
  if (format) {
    try {
      options = JSON.parse(format) as Intl.NumberFormatOptions;
    } catch {
      options = undefined;
    }
  }
  const effectiveOptions = options ?? DEFAULT_DEGREE_FORMAT;
  try {
    return new Intl.NumberFormat(locale ?? undefined, effectiveOptions).format(value);
  } catch {
    if (options) {
      try {
        return new Intl.NumberFormat(locale ?? undefined, DEFAULT_DEGREE_FORMAT).format(value);
      } catch {
        // Fall through to default locale / plain fallback.
      }
    }
    try {
      return new Intl.NumberFormat(undefined, DEFAULT_DEGREE_FORMAT).format(value);
    } catch {
      return `${value}°`;
    }
  }
}
