// Progress's prop types, including the circular SVG ring parts (TASK-643). Type-level:
// `pnpm typecheck` checks the JSX below and its `@ts-expect-error` lines; the runtime part only
// keeps Vitest happy. Never rendered.
import { ref } from "lumiose";
import { expect, it } from "vitest";
import { Progress } from "./progress.tsx";
import type {
  ProgressCircleProps,
  ProgressCircleRangeProps,
  ProgressCircleTrackProps,
} from "./progress.tsx";

export function Typed() {
  const trackRef = ref<SVGCircleElement>();
  const rangeRef = ref<SVGCircleElement>();
  const circleProps: ProgressCircleProps = { "aria-label": "Loading", class: "ring" };
  const trackProps: ProgressCircleTrackProps = { "stroke-dasharray": "4 4" };
  const rangeProps: ProgressCircleRangeProps = { "stroke-linecap": "round" };
  return (
    <>
      <Progress.Root value={64} class="lu-progress-circle" style={{ "--lu-size": "4rem" }}>
        <Progress.Label>Syncing</Progress.Label>
        <Progress.Circle {...circleProps}>
          <Progress.CircleTrack {...trackProps} ref={trackRef} />
          <Progress.CircleRange {...rangeProps} ref={rangeRef} />
          <Progress.Value />
        </Progress.Circle>
      </Progress.Root>
      <Progress.Root value={null}>
        <Progress.Circle aria-label="Loading">
          <Progress.CircleTrack />
          <Progress.CircleRange />
        </Progress.Circle>
        <Progress.Value>{(formatted, value) => (value === null ? "…" : formatted)}</Progress.Value>
      </Progress.Root>
      {/* @ts-expect-error: value is required on Progress.Root */}
      <Progress.Root />
      {/* @ts-expect-error: CircleTrack is an SVG circle, not an HTML div */}
      <Progress.CircleTrack ref={ref<HTMLDivElement>()} />
      {/* @ts-expect-error: CircleRange is an SVG circle, not an HTML div */}
      <Progress.CircleRange ref={ref<HTMLDivElement>()} />
    </>
  );
}

it("is checked by the type checker", () => {
  expect(typeof Typed).toBe("function");
});
