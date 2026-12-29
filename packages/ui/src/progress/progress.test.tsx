// Server HTML of Progress and Meter (TASK-373): native `<progress>` and `<meter>` with a label,
// the value as text (a percentage by default, or your format), `--lu-value`, and an
// indeterminate progress.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Meter } from "../meter/meter.tsx";
import { attrs } from "../test/html.ts";
import { Progress } from "./progress.tsx";

const text = (html: string, tag: string) => html.match(new RegExp(`<${tag}\\b[^>]*>([^<]*)<`))?.[1];

describe("a formatted value out of range", () => {
  it("is clamped, as the bar and aria-valuenow are", async () => {
    const html = await renderToString(() => (
      <Meter.Root value={120} max={100} format={{ maximumFractionDigits: 0 }} locale="en-US">
        <Meter.Label>Battery</Meter.Label>
        <Meter.Value />
        <Meter.Track />
      </Meter.Root>
    ));
    expect(text(html, "span")).toBe("100");
  });
});

describe("Progress on the server", () => {
  it("labels a native progress and writes its value as a percentage", async () => {
    const html = await renderToString(() => (
      <Progress.Root value={30} class="p">
        <Progress.Label>Uploading</Progress.Label>
        <Progress.Value />
        <Progress.Track />
      </Progress.Root>
    ));
    const root = attrs(html, "div");
    expect(root).toMatchObject({ class: "p", style: "--lu-value:30%" });
    const track = attrs(html, "progress");
    expect(track).toMatchObject({ value: "30", max: "100", "aria-valuetext": "30%" });
    expect(attrs(html, "label")).toMatchObject({ for: track.id });
    expect(text(html, "span")).toBe("30%");
  });

  it("counts from min, formats with Intl options, and takes getAriaValueText", async () => {
    const html = await renderToString(() => (
      <Progress.Root
        value={150}
        min={100}
        max={300}
        format={{ style: "unit", unit: "megabyte" }}
        locale="en-US"
        getAriaValueText={(formatted) => `${formatted} of 300 MB`}
      >
        <Progress.Track />
        <Progress.Value>{(formatted, value) => `${formatted} (${value})`}</Progress.Value>
      </Progress.Root>
    ));
    expect(attrs(html, "div").style).toBe("--lu-value:25%");
    expect(attrs(html, "progress")).toMatchObject({
      value: "50",
      max: "200",
      "aria-valuetext": "150 MB of 300 MB",
    });
    expect(text(html, "span")).toBe("150 MB (150)");
  });

  it("is indeterminate with a null value: no value, no text", async () => {
    const html = await renderToString(() => (
      <Progress.Root value={null}>
        <Progress.Track aria-label="Loading" />
        <Progress.Value />
      </Progress.Root>
    ));
    expect(attrs(html, "div")).not.toHaveProperty("style");
    expect(attrs(html, "div")).toHaveProperty("data-indeterminate", "");
    const track = attrs(html, "progress");
    expect(track).not.toHaveProperty("value");
    expect(track).not.toHaveProperty("aria-valuetext");
    expect(text(html, "span")).toBe("");
  });

  it("renders circular SVG parts with a visually-hidden native progress and hides nested Value", async () => {
    const html = await renderToString(() => (
      <Progress.Root value={64} class="lu-progress-circle">
        <Progress.Label>Syncing</Progress.Label>
        <Progress.Circle>
          <Progress.CircleTrack />
          <Progress.CircleRange stroke-linecap="round" />
          <Progress.Value />
        </Progress.Circle>
      </Progress.Root>
    ));
    expect(attrs(html, "div", (a) => a.class === "lu-progress-circle")).toMatchObject({
      style: "--lu-value:64%",
    });
    const circle = attrs(html, "div", (a) => "data-circle" in a);
    expect(circle).toMatchObject({ "data-circle": "", style: "--lu-percent:64" });
    expect(circle).not.toHaveProperty("data-indeterminate");
    const native = attrs(html, "progress");
    expect(native).toMatchObject({ value: "64", max: "100", "aria-valuetext": "64%" });
    expect(attrs(html, "label")).toMatchObject({ for: native.id });
    expect(attrs(html, "svg")).toMatchObject({ "aria-hidden": "true", "data-circle-svg": "" });
    expect(attrs(html, "circle", (a) => "data-circle-track" in a)).toMatchObject({
      "data-circle-track": "",
    });
    const range = attrs(html, "circle", (a) => "data-circle-range" in a);
    expect(range).toMatchObject({
      "data-circle-range": "",
      pathLength: "100",
      "stroke-linecap": "round",
    });
    expect(range).not.toHaveProperty("data-empty");
    expect(attrs(html, "span")).toMatchObject({ "aria-hidden": "true" });
    expect(text(html, "span")).toBe("64%");
    // The Value span sits outside the decorative SVGs in the HTML container.
    expect(html).not.toMatch(/<svg[^>]*>[\s\S]*?<span\b[\s\S]*?<\/svg>/);
  });

  it("keeps Value exposed outside Circle and forwards aria props on Circle to native progress", async () => {
    const html = await renderToString(() => (
      <Progress.Root
        value={150}
        min={100}
        max={300}
        format={{ style: "unit", unit: "megabyte" }}
        locale="en-US"
        getAriaValueText={(formatted) => `${formatted} of 300 MB`}
      >
        <Progress.Circle aria-label="Backup" aria-describedby="backup-note">
          <Progress.CircleTrack />
          <Progress.CircleRange />
        </Progress.Circle>
        <Progress.Value />
      </Progress.Root>
    ));
    const circle = attrs(html, "div", (a) => "data-circle" in a);
    expect(circle).not.toHaveProperty("aria-label");
    expect(circle).not.toHaveProperty("aria-describedby");
    expect(circle.style).toBe("--lu-percent:25");
    expect(attrs(html, "progress")).toMatchObject({
      value: "50",
      max: "200",
      "aria-valuetext": "150 MB of 300 MB",
      "aria-label": "Backup",
      "aria-describedby": "backup-note",
    });
    expect(attrs(html, "span")).not.toHaveProperty("aria-hidden");
    expect(text(html, "span")).toBe("150 MB");
  });

  it("marks zero and indeterminate circular progress cleanly", async () => {
    const zero = await renderToString(() => (
      <Progress.Root value={0}>
        <Progress.Circle aria-label="Queued">
          <Progress.CircleTrack />
          <Progress.CircleRange />
        </Progress.Circle>
      </Progress.Root>
    ));
    expect(attrs(zero, "div", (a) => "data-circle" in a).style).toBe("--lu-percent:0");
    expect(attrs(zero, "circle", (a) => "data-circle-range" in a)).toHaveProperty("data-empty", "");

    const indeterminate = await renderToString(() => (
      <Progress.Root value={null}>
        <Progress.Circle aria-label="Preparing">
          <Progress.CircleTrack />
          <Progress.CircleRange />
          <Progress.Value />
        </Progress.Circle>
      </Progress.Root>
    ));
    const circle = attrs(indeterminate, "div", (a) => "data-circle" in a);
    expect(circle).toHaveProperty("data-indeterminate", "");
    expect(circle).not.toHaveProperty("style");
    expect(attrs(indeterminate, "progress")).not.toHaveProperty("value");
    expect(attrs(indeterminate, "circle", (a) => "data-circle-range" in a)).not.toHaveProperty(
      "data-empty",
    );
  });

  it("throws when CircleTrack or CircleRange renders outside Progress.Circle", async () => {
    await expect(
      renderToString(() => (
        <Progress.Root value={50}>
          <Progress.CircleTrack />
        </Progress.Root>
      )),
    ).rejects.toThrow("Progress.CircleTrack");
    await expect(
      renderToString(() => (
        <Progress.Root value={50}>
          <Progress.CircleRange />
        </Progress.Root>
      )),
    ).rejects.toThrow("Progress.CircleRange");
  });
});

describe("Meter on the server", () => {
  it("labels a native meter with its range, bands and value text", async () => {
    const html = await renderToString(() => (
      <Meter.Root value={0.8} min={0} max={1}>
        <Meter.Label>Storage</Meter.Label>
        <Meter.Value />
        <Meter.Track low={0.5} high={0.75} optimum={0.2} />
      </Meter.Root>
    ));
    expect(attrs(html, "div").style).toBe("--lu-value:80%");
    const track = attrs(html, "meter");
    expect(track).toMatchObject({
      value: "0.8",
      min: "0",
      max: "1",
      low: "0.5",
      high: "0.75",
      optimum: "0.2",
      "aria-valuetext": "80%",
    });
    expect(attrs(html, "label")).toMatchObject({ for: track.id });
    expect(text(html, "span")).toBe("80%");
  });
});
