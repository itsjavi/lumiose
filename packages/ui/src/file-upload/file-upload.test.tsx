// Server-rendered HTML tests for FileUpload (TASK-635): native `<input type="file">` wiring,
// FieldContext inheritance, compound anatomy, and formatted item sizes.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Field } from "../field/field.tsx";
import { Form } from "../form/form.tsx";
import { FileUpload } from "./file-upload.tsx";
import { attrs } from "../test/html.ts";

describe("FileUpload server rendering", () => {
  it("renders a real native file input and compound parts", async () => {
    const html = await renderToString(() => (
      <FileUpload.Root
        name="docs"
        accept=".pdf,image/*"
        multiple
        maxFileSize={1024}
        maxFiles={3}
        required
      >
        <FileUpload.Dropzone>
          <p>Drop files</p>
          <FileUpload.Trigger>Browse</FileUpload.Trigger>
        </FileUpload.Dropzone>
        <FileUpload.Input aria-label="Documents" />
        <FileUpload.List />
        <FileUpload.Clear>Clear all</FileUpload.Clear>
      </FileUpload.Root>
    ));

    const root = attrs(html, "lu-file-upload");
    expect(root.accept).toBe(".pdf,image/*");
    expect(root["max-file-size"]).toBe("1024");
    expect(root["max-files"]).toBe("3");
    expect("multiple" in root).toBe(true);
    expect("data-empty" in root).toBe(true);

    const input = attrs(html, "input");
    expect(input.type).toBe("file");
    expect(input.name).toBe("docs");
    expect(input.accept).toBe(".pdf,image/*");
    expect("multiple" in input).toBe(true);
    expect("required" in input).toBe(true);
    expect(input["aria-label"]).toBe("Documents");

    expect(html).toContain("No file chosen");
    const list = attrs(html, "ul");
    expect("data-auto-list" in list).toBe(true);
    expect("hidden" in list).toBe(true);

    const clear = attrs(html, "button", (a) => "data-clear" in a);
    expect("hidden" in clear).toBe(true);
    expect(attrs(html, "button", (a) => "data-trigger" in a)).toMatchObject({
      type: "button",
      inert: "",
      "data-native-trigger": "",
    });
  });

  it("reserves a localized filename even without a trigger", async () => {
    const html = await renderToString(() => (
      <FileUpload.Root lang="fr-CA">
        <FileUpload.Dropzone>Déposer</FileUpload.Dropzone>
        <FileUpload.Input aria-label="Document" />
      </FileUpload.Root>
    ));
    expect(html).toContain("Aucun fichier sélectionné");
    expect(attrs(html, "bdi", (a) => "data-selected" in a)).toBeDefined();
  });

  it("integrates with FieldContext and Form server errors", async () => {
    const html = await renderToString(() => (
      <Form errors={{ resume: "Attach a PDF file." }}>
        <Field.Root name="resume">
          <Field.Label>Resume</Field.Label>
          <Field.Description>PDF up to 2 MB.</Field.Description>
          <FileUpload.Root accept=".pdf">
            <FileUpload.Dropzone>Drop PDF</FileUpload.Dropzone>
            <FileUpload.Input />
          </FileUpload.Root>
          <Field.Error />
        </Field.Root>
      </Form>
    ));

    const label = attrs(html, "label");
    const input = attrs(html, "input");
    const desc = attrs(html, "p");
    const error = attrs(html, "output");
    const root = attrs(html, "lu-file-upload");
    const zone = attrs(html, "div", (a) => "data-dropzone" in a);

    expect(input.id).toBe(label.for);
    expect(input.name).toBe("resume");
    expect(input["aria-invalid"]).toBe("true");
    expect(input["aria-describedby"]).toBe(`${desc.id} ${error.id}`);
    expect("data-invalid" in root).toBe(true);
    expect("data-invalid" in zone).toBe(true);
  });

  it("inherits disabled from Field.Root", async () => {
    const html = await renderToString(() => (
      <Field.Root name="avatar" disabled>
        <Field.Label>Avatar</Field.Label>
        <FileUpload.Root>
          <FileUpload.Dropzone>
            <FileUpload.Trigger>Pick</FileUpload.Trigger>
          </FileUpload.Dropzone>
          <FileUpload.Input />
          <FileUpload.Clear>Clear</FileUpload.Clear>
        </FileUpload.Root>
      </Field.Root>
    ));

    expect("disabled" in attrs(html, "input")).toBe(true);
    expect("disabled" in attrs(html, "button", (a) => "data-trigger" in a)).toBe(true);
    expect("disabled" in attrs(html, "button", (a) => "data-clear" in a)).toBe(true);
    expect("data-disabled" in attrs(html, "lu-file-upload")).toBe(true);
  });

  it("renders Item, ItemName, ItemSize, and ItemRemove with formatted sizes", async () => {
    const file = new File([new Uint8Array(1536)], "report.pdf", { type: "application/pdf" });
    const html = await renderToString(() => (
      <FileUpload.Root files={[file]} removeLabel="Delete">
        <FileUpload.List>
          <FileUpload.Item file={file}>
            <FileUpload.ItemName />
            <FileUpload.ItemSize />
            <FileUpload.ItemRemove />
          </FileUpload.Item>
        </FileUpload.List>
        <FileUpload.Clear>Clear</FileUpload.Clear>
      </FileUpload.Root>
    ));

    expect(html).toContain("report.pdf");
    expect(html).toContain("1.5 KB");
    expect(attrs(html, "button", (a) => "data-item-remove" in a)["aria-label"]).toBe(
      "Delete report.pdf",
    );
    expect("hidden" in attrs(html, "button", (a) => "data-clear" in a)).toBe(false);
    expect("hidden" in attrs(html, "ul")).toBe(false);
    expect("data-auto-list" in attrs(html, "ul")).toBe(false);
  });

  it("throws when a part renders outside FileUpload.Root", async () => {
    await expect(renderToString(() => <FileUpload.Dropzone />)).rejects.toThrow(
      "FileUpload.Dropzone must be inside <FileUpload.Root>",
    );
    await expect(renderToString(() => <FileUpload.ItemName />)).rejects.toThrow(
      "FileUpload.ItemName must be inside <FileUpload.Item>",
    );
  });
});
