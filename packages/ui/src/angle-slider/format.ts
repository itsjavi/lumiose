// Angle math and degree formatting shared by AngleSlider (server HTML, islands) and its client
// script (`angle-slider.script.ts`). Must not import `lumiose`.

const DEFAULT_STEP = 1;
const DEFAULT_LARGE_STEP = 15;
const FULL_CIRCLE = 360;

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
  const digits = Math.min(100, precisionOf(step));
  const rounded = digits === 0 ? Math.round(value) : Number(value.toFixed(digits));
  return rounded === 0 ? 0 : rounded;
}

/** Number of grid points in [0, 360). A rounded last tick at 360 belongs to the next turn. */
function stepCount(step: number): number {
  const count = Math.ceil(FULL_CIRCLE / step);
  return cleanFloat((count - 1) * step, step) >= FULL_CIRCLE ? count - 1 : count;
}

// Wrap the index before multiplying. With an 11° step the tick after 352° is 0°,
// whereas wrapping 363° in degrees would leave the input off the grid at 3°.
function angleAt(index: number, step: number): number {
  const count = stepCount(step);
  const wrapped = index % count;
  return cleanFloat((wrapped < 0 ? wrapped + count : wrapped) * step, step);
}

/** Reduce absolute angles to one turn, then snap to a tick on the dial. */
export function normalizeAngle(value: number, step = DEFAULT_STEP): number {
  if (!Number.isFinite(value)) return 0;
  const s = normalizeStep(step);
  const degrees = value % FULL_CIRCLE;
  return angleAt(Math.round((degrees < 0 ? degrees + FULL_CIRCLE : degrees) / s), s);
}

/** Keyboard moves count ticks, even when the last gap back to zero is shorter than a step. */
export function moveAngle(value: number, delta: number, step: number): number {
  return angleAt(Math.round(value / step) + Math.round(delta / step), step);
}

/** The highest valid angle step strictly below 360, used for End and the native and ARIA maxima. */
export function lastStep(step = DEFAULT_STEP): number {
  const s = normalizeStep(step);
  return cleanFloat((stepCount(s) - 1) * s, s);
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
