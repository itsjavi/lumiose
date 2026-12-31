# File Upload

> A dropzone and file picker built on a real native `<input type="file">`. Without JavaScript, the native input stays visible and submits in `<form enctype="multipart/form-data">`. A script adds drag-and-drop (`data-dragging`), client-side `accept`, `maxFileSize`, and `maxFiles` validation, and `DataTransfer` syncing so removals and clears update the native `FileList`.

## Examples

```tsx check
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
The optional `@lumiose/ui/file-upload.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-file-upload` on `Root`. The dropzone uses a dashed border at
rest, switches to a solid doubled border and muted fill while dragging (`data-dragging`), and adds a
4px logical-start bar when invalid (`data-invalid`) so state never depends on hue alone. Empty
`ItemRemove` buttons show a 14px close mask (`--lu-icon-x`) inside a 28px target.

**With your own CSS**, style `Root` with `[data-dragging]`, `[data-invalid]`, `[data-disabled]`,
and `[data-empty]`, and use your own classes on `Dropzone`, `Trigger`, `Clear`, `List`, `Item`,
`ItemName`, `ItemSize`, and `ItemRemove`.

`@lumiose/ui/file-upload.css` places the native input over the trigger until the script loads.
Put `Trigger` just before `Input` or directly inside the preceding `Dropzone` to share the row.
Without a trigger, the native picker stays available.

## Keyboard and focus

| Key / Action   | Does                                                                                          |
| -------------- | --------------------------------------------------------------------------------------------- |
| Tab            | Moves to the trigger or buttonless dropzone, visible native picker, remove buttons and Clear. |
| Enter / Space  | Opens the file picker when focus is on a buttonless `Dropzone` or `Trigger`.                  |
| Remove / Clear | Removes the item(s), syncs the native `FileList`, and keeps focus inside the group.           |

When an item is removed, focus moves to the next remaining remove button, or back to the trigger or
dropzone once the list is empty.

## Without JavaScript, and the element's script

Without JavaScript, `Clear` stays hidden and the native `<input type="file">` stays
visible with its `id`, `name`, `accept`, `multiple`, `required`, `disabled`, and `Field` attributes,
so standard `<form enctype="multipart/form-data">` submissions and browser validation work as usual.
The picker and filename share one row, even with just a dropzone. The browser supplies the
filename text. When you include a `Trigger`, the native input takes focus and clicks over the
same button face until the script makes the trigger interactive.
The script shows the chosen names or “No file chosen” in the page's language. Set `lang` on
`Root` or `Input` to change that language.

The script upgrades the markup in place: it handles drag-and-drop without child-element
flicker, validates `accept`, `maxFileSize`, and `maxFiles`, syncs accepted and remaining files back
to `input.files` via `DataTransfer`, mirrors `Field` state, populates empty `List` elements on
server pages, and resets cleanly on form reset.

> **Browser support:** `DataTransfer` is supported across current Chromium, Firefox, and Safari releases. In browsers or
> test environments without writable `input.files`, the accepted file list and callbacks still update
> in memory.

## Related

- [Field](field.md): label, description, and validation errors for the file input.
- [Form](form.md): submitting multipart forms and resetting controls.
- [Button](button.md): styling `Trigger` and `Clear` with `lu-button`.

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
where codes are `"file-invalid-type"`, `"file-too-large"`, and `"too-many-files"`. The element
`Root` renders fires them as DOM events too, and takes the invoker commands `--open` and `--clear`
([How it works](how-it-works.md#lu-file-upload)).
