import { FileUpload } from "@lumiose/ui";
import { signal } from "lumiose";

export function FileUploadSignals() {
  const files = signal<File[]>([]);
  const accepted = signal("");
  const rejected = signal("");

  return (
    <div style="display: grid; gap: 1rem; max-inline-size: 28rem">
      <FileUpload.Root
        name="attachments"
        accept="image/png,.pdf"
        multiple
        maxFileSize={1024}
        maxFiles={2}
        bind:files={files}
        onFileAccept={(list) => accepted.set(list.map((f) => f.name).join(", "))}
        onFileReject={(list) =>
          rejected.set(list.map((r) => `${r.file.name}:${r.errors.join("+")}`).join(", "))
        }
        class="lu-file-upload"
      >
        <FileUpload.Dropzone>
          <p>Drop files or choose below</p>
          <FileUpload.Trigger class="lu-button">Browse files</FileUpload.Trigger>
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
      </FileUpload.Root>

      <output data-testid="file-upload-state">
        {`files: ${
          files()
            .map((f) => f.name)
            .join(",") || "none"
        }, accepted: ${accepted() || "none"}, rejected: ${rejected() || "none"}`}
      </output>
    </div>
  );
}
