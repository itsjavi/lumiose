import type { DocumentProps } from "lumiose";
import { createServerRenderer } from "lumiose/internal/app/server/render.ts";
import { describe, expect, it } from "vitest";
import {
  Breadcrumb,
  Clipboard,
  ColorField,
  DateField,
  Editable,
  FileUpload,
  Marquee,
  NumberField,
  Pagination,
  ScrollArea,
  Spinner,
  Splitter,
  Steps,
  Toast,
} from "../index.ts";

function Document(props: DocumentProps) {
  return (
    <html lang="es-MX">
      <head>{props.head}</head>
      <body>{props.body}</body>
    </html>
  );
}

async function render(page: () => JSX.Element) {
  const request = new Request("https://lumiose.test/");
  const result = await createServerRenderer()(
    { layouts: [], document: Document, page, props: {}, params: {} },
    { request, signal: request.signal, resolveAll: true },
  );
  return result.body;
}

describe("component labels in a Spanish document", () => {
  it("uses the primary language for default actions and status text", async () => {
    const body = await render(() => (
      <>
        <Clipboard.Root>
          <Clipboard.Trigger />
        </Clipboard.Root>
        <ColorField.Root>
          <ColorField.Trigger />
        </ColorField.Root>
        <DateField.Root>
          <DateField.Trigger />
        </DateField.Root>
        <Editable.Root>
          <Editable.EditTrigger />
          <Editable.SubmitTrigger />
          <Editable.CancelTrigger />
        </Editable.Root>
        <FileUpload.Root>
          <FileUpload.Input />
          <FileUpload.Item>
            <FileUpload.ItemRemove />
          </FileUpload.Item>
        </FileUpload.Root>
        <Marquee.Root>
          <Marquee.Toggle />
        </Marquee.Root>
        <ScrollArea.Root>
          <ScrollArea.JumpToBottom />
        </ScrollArea.Root>
        <Splitter.Root>
          <Splitter.Panel id="nav" />
          <Splitter.ResizeTrigger />
          <Splitter.Panel>
            <Splitter.CollapseTrigger panel="nav" />
          </Splitter.Panel>
        </Splitter.Root>
        <Steps.Root>
          <Steps.PrevTrigger />
          <Steps.NextTrigger />
        </Steps.Root>
      </>
    ));
    expect(body).toContain("Ningún archivo seleccionado");
    for (const label of [
      "Copiar",
      "Elegir color",
      "Elegir fecha",
      "Editar",
      "Guardar",
      "Cancelar",
      "Quitar",
      "Pausar",
      "Ir al final",
      "Cambiar tamaño de panel 1",
      "Mostrar u ocultar panel",
      "Anterior",
      "Siguiente",
    ]) {
      expect(body).toContain(`aria-label="${label}"`);
    }
  });

  it("honours explicit labels and children, then part and root languages", async () => {
    const body = await render(() => (
      <>
        <Spinner label="Buscando…" />
        <Breadcrumb.Root aria-labelledby="heading" />
        <Toast.Viewport aria-label="Avisos" />
        <NumberField.Root lang="fr">
          <NumberField.Increment />
          <NumberField.Decrement aria-label="Moins" />
        </NumberField.Root>
        <Pagination.Root lang="de" aria-label="Seiten">
          <Pagination.Previous />
          <Pagination.Next lang="fr" />
          <Pagination.Next>Weiterlesen</Pagination.Next>
        </Pagination.Root>
        <FileUpload.Root removeLabel="Borrar">
          <FileUpload.Item>
            <FileUpload.ItemRemove />
          </FileUpload.Item>
        </FileUpload.Root>
      </>
    ));
    expect(body).toContain(">Buscando…</span>");
    expect(body).not.toContain("Ruta de navegación");
    for (const name of ["Avisos", "Augmenter", "Moins", "Seiten", "Borrar"]) {
      expect(body).toContain(`aria-label="${name}"`);
    }
    for (const text of ["Zurück", "Suivant", "Weiterlesen"]) {
      expect(body).toContain(`>${text}</button>`);
    }
  });
});
