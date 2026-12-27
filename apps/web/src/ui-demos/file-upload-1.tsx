// Generated from packages/ui/docs/file-upload.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { FileUpload } from "@lumiose/ui";
import { signal } from "lumiose";

export function AttachmentUpload() {
  const files = signal<File[]>([]);
  const message = signal("");

  return (
    <FileUpload.Root
      name="attachments"
      accept="image/*,.pdf"
      multiple
      maxFileSize={2 * 1024 * 1024}
      maxFiles={3}
      bind:files={files}
      onFileReject={(rejections) => {
        message.set(rejections.map((r) => `${r.file.name}: ${r.errors.join(", ")}`).join("; "));
      }}
      onFileAccept={() => message.set("")}
      class="lu-file-upload"
    >
      <FileUpload.Dropzone>
        <p>Drop images or PDFs (max 2 MB, up to 3)</p>
        <FileUpload.Trigger class="lu-button">Choose files</FileUpload.Trigger>
      </FileUpload.Dropzone>
      <FileUpload.Input aria-label="Attachments" />
      <FileUpload.List>
        {files().map((file) => (
          <FileUpload.Item file={file}>
            <FileUpload.ItemName />
            <FileUpload.ItemSize />
            <FileUpload.ItemRemove />
          </FileUpload.Item>
        ))}
      </FileUpload.List>
      <FileUpload.Clear class="lu-button">Clear all</FileUpload.Clear>
      {message() && <p role="alert">{message()}</p>}
    </FileUpload.Root>
  );
}
