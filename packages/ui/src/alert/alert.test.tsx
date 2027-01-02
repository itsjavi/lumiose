// Server HTML of Alert (TASK-632): semantic roles for polite (`status`), assertive (`alert`), and
// static (`note`) banners, `aria-atomic` on live alerts, passthrough props, and `notInside` guards.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { attrs } from "../test/html.ts";
import { Alert } from "./alert.tsx";

describe("Alert on the server", () => {
  it("renders a polite status live region by default with title and description", async () => {
    const html = await renderToString(() => (
      <Alert.Root class="lu-alert">
        <Alert.Title>Deployment queued</Alert.Title>
        <Alert.Description>Your build will start shortly.</Alert.Description>
      </Alert.Root>
    ));
    expect(attrs(html, "div")).toEqual({
      role: "status",
      "aria-atomic": "true",
      class: "lu-alert",
    });
    expect(attrs(html, "div", (a) => "data-title" in a)).toEqual({ "data-title": "" });
    expect(html).toContain(">Deployment queued</div>");
    expect(html).toContain('<p data-description="">Your build will start shortly.</p>');
  });

  it("switches to role=alert when live is assertive", async () => {
    const html = await renderToString(() => (
      <Alert.Root live="assertive" class="lu-alert" data-variant="destructive">
        <Alert.Title>Payment failed</Alert.Title>
        <Alert.Description>Update your card to keep the workspace active.</Alert.Description>
      </Alert.Root>
    ));
    expect(attrs(html, "div")).toEqual({
      role: "alert",
      "aria-atomic": "true",
      class: "lu-alert",
      "data-variant": "destructive",
    });
  });

  it("renders a static note callout without aria-atomic when live is off", async () => {
    const html = await renderToString(() => (
      <Alert.Root live="off" id="maintenance-note">
        <Alert.Title>Scheduled maintenance</Alert.Title>
        <Alert.Description>Read-only mode on Sunday at 02:00 UTC.</Alert.Description>
      </Alert.Root>
    ));
    expect(attrs(html, "div")).toEqual({
      role: "note",
      id: "maintenance-note",
    });
  });

  it("lets caller props override role and forward ids on parts", async () => {
    const html = await renderToString(() => (
      <Alert.Root live="off" role="region" aria-labelledby="custom-title">
        <Alert.Title id="custom-title" class="heading">
          Notice
        </Alert.Title>
        <Alert.Description id="custom-desc" class="body">
          Details.
        </Alert.Description>
      </Alert.Root>
    ));
    expect(attrs(html, "div")).toEqual({
      role: "region",
      "aria-labelledby": "custom-title",
    });
    expect(attrs(html, "div", (a) => a.id === "custom-title")).toEqual({
      id: "custom-title",
      class: "heading",
      "data-title": "",
    });
    expect(attrs(html, "p")).toEqual({ id: "custom-desc", class: "body", "data-description": "" });
  });

  it("throws when Alert.Title or Alert.Description is rendered outside Alert.Root", async () => {
    await expect(renderToString(() => <Alert.Title>Oops</Alert.Title>)).rejects.toThrow(
      "Alert.Title must be inside <Alert.Root>.",
    );
    await expect(renderToString(() => <Alert.Description>Oops</Alert.Description>)).rejects.toThrow(
      "Alert.Description must be inside <Alert.Root>.",
    );
  });
});
