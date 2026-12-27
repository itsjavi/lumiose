// Server HTML of Spinner (TASK-632): `role="status"` with localized default label, custom `label`
// override, decorative `label=""` / `aria-hidden="true"` mode for buttons with visible text, and
// passthrough `aria-label` / `aria-labelledby`.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { Spinner } from "./spinner.tsx";

describe("Spinner on the server", () => {
  it("renders role=status with the English default label", async () => {
    const html = await renderToString(() => <Spinner class="lu-spinner" />);
    expect(attrs(html, "span")).toEqual({
      role: "status",
      class: "lu-spinner",
      "data-spinner": "",
    });
    expect(html).toContain('<span data-label="">Loading</span>');
  });

  it("localizes the default label from lang and falls back to English for unknown tags", async () => {
    const es = await renderToString(() => <Spinner lang="es-ES" />);
    expect(es).toContain('<span data-label="">Cargando</span>');
    const fr = await renderToString(() => <Spinner lang="fr" />);
    expect(fr).toContain('<span data-label="">Chargement</span>');
    const unknown = await renderToString(() => <Spinner lang="eo" />);
    expect(unknown).toContain('<span data-label="">Loading</span>');
  });

  it("uses the custom label prop over the default", async () => {
    const html = await renderToString(() => <Spinner label="Saving changes" lang="es" />);
    expect(attrs(html, "span")).toEqual({
      role: "status",
      lang: "es",
      "data-spinner": "",
    });
    expect(html).toContain('<span data-label="">Saving changes</span>');
  });

  it("marks itself decorative when label is empty or aria-hidden is true", async () => {
    const empty = await renderToString(() => (
      <button type="button" disabled>
        <Spinner label="" class="lu-spinner" /> Saving…
      </button>
    ));
    expect(attrs(empty, "span")).toEqual({
      class: "lu-spinner",
      "aria-hidden": "true",
      "data-spinner": "",
    });
    expect(empty).not.toContain("data-label");

    const hidden = await renderToString(() => <Spinner aria-hidden="true" />);
    expect(attrs(hidden, "span")).toEqual({
      "aria-hidden": "true",
      "data-spinner": "",
    });
    expect(hidden).not.toContain("data-label");
  });

  it("omits the hidden text span when aria-label or aria-labelledby names the status", async () => {
    const byLabel = await renderToString(() => <Spinner aria-label="Fetching records" />);
    expect(attrs(byLabel, "span")).toEqual({
      role: "status",
      "aria-label": "Fetching records",
      "data-spinner": "",
    });
    expect(byLabel).not.toContain("data-label");

    const byRef = await renderToString(() => <Spinner aria-labelledby="busy-msg" />);
    expect(attrs(byRef, "span")).toEqual({
      role: "status",
      "aria-labelledby": "busy-msg",
      "data-spinner": "",
    });
    expect(byRef).not.toContain("data-label");
  });
});
