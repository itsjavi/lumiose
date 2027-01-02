# File Upload

> Use File Upload to pick files or drop them into a form. Limit their type, size and number, then let people review and remove files before submitting.

## Examples

```sh
npx lumiose ui add file-upload
```

```tsx check
import { FileUpload } from "#/components/ui/file-upload.tsx";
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
```

## Anatomy

```tsx
<FileUpload.Root name="files" multiple>
  <FileUpload.Dropzone>
    <p>Drop files here or</p>
    <FileUpload.Trigger>Choose files</FileUpload.Trigger>
  </FileUpload.Dropzone>
  <FileUpload.Input aria-label="Upload files" />
  <FileUpload.List>
    <FileUpload.Item file={file}>
      <FileUpload.ItemName />
      <FileUpload.ItemSize />
      <FileUpload.ItemRemove />
    </FileUpload.Item>
  </FileUpload.List>
  <FileUpload.Clear>Clear all</FileUpload.Clear>
</FileUpload.Root>
```

| Part         | Renders                                                                                                                    |
| ------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `Root`       | `<lu-file-upload>`, with `data-dragging`, `data-invalid`, `data-disabled`, and `data-empty`                                |
| `Dropzone`   | `<div data-dropzone>`: click or drop target; `role="button"` and `tabindex="0"` when it contains no interactive descendant |
| `Trigger`    | `<button type="button" data-trigger>`: opens the native file picker; the input handles clicks without JavaScript           |
| `Input`      | `<input type="file">`: native control, hidden once upgraded alongside a `Trigger`                                          |
| `Clear`      | `<button type="button" data-clear>`: clears all files; hidden while empty and without JavaScript                           |
| `List`       | `<ul data-list>`: auto-populated when empty (server pages), or renders `Item` children in an island                        |
| `Item`       | `<li data-item>`: one selected file row                                                                                    |
| `ItemName`   | `<span data-item-name>`: the item's `file.name` or custom children                                                         |
| `ItemSize`   | `<span data-item-size>`: formatted byte size or custom children                                                            |
| `ItemRemove` | `<button type="button" data-item-remove>`: removes the item and syncs the native `FileList`                                |

## Headless

```ts
import { FileUpload } from "@lumiose/ui"; // or "@lumiose/ui/file-upload"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/file-upload.css` entry overlays the native input on the
trigger until upgrade. Put `Trigger` directly before `Input` or inside the preceding
`Dropzone` to share the row. Omit it to keep the native picker.

Style `[data-dragging]`, `[data-invalid]`, `[data-disabled]` and `[data-empty]` on `Root`.
Give individual parts a `class` or use the attributes in Anatomy.

The [theme](themed-components.md#import-uicss) uses `lu-file-upload` on `Root` and `lu-button` on `Trigger` and `Clear`.
With `data-dragging` the dashed dropzone border doubles and turns solid over a muted fill.
With `data-invalid` a 4px bar appears at the inline start. Empty remove buttons use a 14px
`--lu-icon-x` mask in a 28px target.

## Keyboard and focus

Tab reaches the trigger or buttonless dropzone, visible native picker, remove buttons
and Clear. Enter or Space opens the picker from either trigger or dropzone.
Removal focuses the next remove button. Emptying the list returns focus to the
trigger or dropzone.

## Without JavaScript, and the element's script

The visible file input keeps its id, name, `accept`, `multiple`, `required`, `disabled`
and Field attributes. Submissions with `<form enctype="multipart/form-data">` and
browser validation work as usual.
The browser shows filenames alongside the picker, even with just a dropzone. The input
takes clicks and focus over any trigger. Clear stays hidden.

The [script](how-it-works.md#lu-file-upload) adds drag and drop, checks type, size
and count and keeps the file list in sync. The filename beside the picker wraps on
narrow screens. Set `lang` on `Root` or `Input` to change
the page language used for filenames and “No file chosen”.

> **Browser support:** `DataTransfer` is supported across current Chromium, Firefox, and Safari releases. In browsers or
> test environments without writable `input.files`, the accepted file list and callbacks still update
> in memory.

## Related

- [Field](field.md): label, description, and validation errors for the file input.
- [Form](form.md): submitting multipart forms and resetting controls.
- [Button](button.md): themed trigger and clear button variants.

## API

### FileUpload.Root

| Prop            | Type                                          | Default    | Description                                                                   |
| --------------- | --------------------------------------------- | ---------- | ----------------------------------------------------------------------------- |
| `files`         | `readonly File[]`                             |            | Accepted files when controlled in an island. Pair with `onFilesChange`.       |
| `onFilesChange` | `(files: File[]) => void`                     |            | Called when accepted files change (pick, drop, remove, clear, or form reset). |
| `bind:files`    | `Signal<File[]>`                              |            | Stands in for `files` and `onFilesChange`.                                    |
| `onFileAccept`  | `(files: File[]) => void`                     |            | Called with newly accepted files after a pick or drop.                        |
| `onFileReject`  | `(rejections: FileUploadRejection[]) => void` |            | Called with rejected files and their error codes.                             |
| `accept`        | `string`                                      |            | Comma-separated MIME types, wildcards (`image/*`), or extensions (`.pdf`).    |
| `multiple`      | `boolean`                                     | `false`    | Allows selecting more than one file; new valid picks append up to `maxFiles`. |
| `maxFileSize`   | `number`                                      |            | Maximum size per file, in bytes.                                              |
| `maxFiles`      | `number`                                      |            | Maximum total accepted files when `multiple` is set.                          |
| `name`, `form`  | `string`                                      |            | Native input `name` (defaults to the `Field`'s) and external `form` id.       |
| `id`            | `string`                                      | generated  | The `<input type="file">`'s id, for `<label for>`.                            |
| `required`      | `boolean`                                     | `false`    | Requires at least one accepted file before form submission.                   |
| `disabled`      | `boolean`                                     | `false`    | Disables the input, dropzone, trigger, clear, and remove buttons.             |
| `capture`       | `"user" \| "environment" \| boolean`          |            | Mobile camera/microphone capture hint passed to `<input type="file">`.        |
| `removeLabel`   | `string`                                      | `"Remove"` | Accessible label prefix before each file name on `ItemRemove`.                |

The remove buttons use the page's language by default. Override it with `lang` on `Root`,
or set `removeLabel` for your own wording.

### The other parts

The themed `Trigger` and `Clear` also accept `variant="primary"`, `"secondary"` or `"destructive"`.

`Dropzone` takes `<div>` props. `Trigger`, `Clear`, and `ItemRemove` take `<button>` props. `Input`
takes `<input>` props except the ones `Root` owns (`type`, `value`, `id`, `name`, `form`, `accept`,
`multiple`, `required`, `capture`). `List` takes `<ul>` props; leaving it empty populates rows
automatically from the accepted files. `Item` takes `<li>` props plus `file?: File`. `ItemName` and
`ItemSize` take `<span>` props.

Inside a [Field](field.md), `Input` inherits `id`, `name`, `disabled`, `aria-describedby`, and
`aria-invalid`; the script mirrors `aria-describedby` onto the visible trigger or dropzone and sets
`data-invalid` on `Root` and `Dropzone`.

### Validation and events

Each rejected entry in `FileUploadRejection` has `{ file: File, errors: FileUploadRejectionCode[] }`
where codes are `"file-invalid-type"`, `"file-too-large"`, and `"too-many-files"`. See
[How it works](how-it-works.md#lu-file-upload) for DOM events and invoker commands.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger`, `Clear`, `ItemRemove` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger`, `Clear`, `ItemRemove` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Dropzone`, `ItemName`, `ItemSize` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
