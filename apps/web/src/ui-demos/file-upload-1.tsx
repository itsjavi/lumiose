// Generated from packages/ui/docs/file-upload.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { FileUpload } from "../../../../packages/ui/themed/file-upload.tsx";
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
        const reasons = rejections.map(({ file, errors }) => `${file.name}: ${errors.join(", ")}`);
        message.set(reasons.join("; "));
      }}
      onFileAccept={() => message.set("")}
    >
      <FileUpload.Dropzone>
        <p>Drop images or PDFs (max 2 MB, up to 3)</p>
        <FileUpload.Trigger variant="primary">Choose files</FileUpload.Trigger>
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
      <FileUpload.Clear>Clear all</FileUpload.Clear>
      {message() && <p role="alert">{message()}</p>}
    </FileUpload.Root>
  );
}
