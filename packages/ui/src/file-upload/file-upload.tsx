// FileUpload (decision-62, decision-91, TASK-635): an accessible dropzone and file picker built
// around a real native `<input type="file">`. Without JavaScript the native input stays visible
// and submits inside `<form enctype="multipart/form-data">`. With JavaScript, `<lu-file-upload>`
// (file-upload.script.ts) adds drag-and-drop (`data-dragging`), client-side `accept` /
// `maxFileSize` / `maxFiles` validation, `DataTransfer` syncing back to the native input on drops,
// removals and Clear, auto-list rendering on server pages, and Field integration.
import { NativeButton, type NativeProps } from "../native.tsx";
import { Box, Inline, type PartProps } from "../render.tsx";
import { noFileLabel, removeLabel as defaultRemoveLabel } from "../locale/labels.ts";
import { labelLanguage } from "../locale/language.ts";
import { createContext, effect, isServer, ref, untrack, useContext, useId } from "lumiose";
import { controlLabel, useInputId, describedBy, useField } from "../field/context.ts";
import { onFormReset } from "../form/reset.ts";
import { chained } from "../batched.ts";
import { notInside } from "../not-inside.ts";
import type {
  FileUploadElement,
  FileUploadFilesDetail,
  FileUploadRejectDetail,
  FileUploadRejection,
  FileUploadRejectionCode,
} from "./file-upload.script.ts";
import fileUploadScript from "./file-upload.script.ts?client";
import type { Without } from "../without.ts";

export type { FileUploadRejection, FileUploadRejectionCode };

/**
 * The element props Root passes to `<lu-file-upload>`, without the brand of intrinsic elements'
 * props, so that `bind:files` applies to Root.
 */
type ElementProps = {
  [
    K in keyof JSX.HTMLProps<FileUploadElement> as K extends string ? K : never
  ]: JSX.HTMLProps<FileUploadElement>[K];
};

/**
 * `FileUpload.Root` renders `<lu-file-upload>` around the dropzone, trigger, native file input,
 * file list and clear button. `bind:files={signal}` stands in for `files` and `onFilesChange`.
 */
export interface FileUploadRootProps extends Without<ElementProps, "children" | "id"> {
  /** The accepted files when controlled from an island. Pair with `onFilesChange` or `bind:files`. */
  files?: readonly File[];
  /** Called whenever the accepted files list changes (picking, dropping, removing or clearing). */
  onFilesChange?: (files: File[]) => void;
  /** Called with the newly accepted files after a pick or drop. */
  onFileAccept?: (files: File[]) => void;
  /** Called with files rejected by `accept`, `maxFileSize` or `maxFiles`, and their error codes. */
  onFileReject?: (rejections: FileUploadRejection[]) => void;
  /** Comma-separated MIME types, wildcards (`image/*`) or file extensions (`.pdf`). */
  accept?: string;
  /** Allows picking and dropping more than one file; new files append up to `maxFiles`. */
  multiple?: boolean;
  /** Maximum allowed size of each file, in bytes. */
  maxFileSize?: number;
  /** Maximum number of accepted files when `multiple` is set. */
  maxFiles?: number;
  /** The name the native `<input type="file">` submits under. Defaults to the Field's `name`. */
  name?: string;
  /** The id of a form the file input belongs to when rendered outside it. */
  form?: string;
  /** The `<input type="file">`'s id, for `<label for>`. Defaults to generated or the Field's id. */
  id?: string;
  /** Requires at least one file before the form submits. */
  required?: boolean;
  /** Disables the file input, dropzone, trigger, clear and remove controls. */
  disabled?: boolean;
  /** Hints mobile browsers to capture media directly (`"user"` or `"environment"`). */
  capture?: "user" | "environment" | boolean;
  /**
   * Accessible label prefix for remove buttons (before the file name).
   * Defaults to the page's language (`"Remove"` in English).
   */
  removeLabel?: string;
  /** The parts: `Dropzone`, `Trigger`, `Input`, `List`, `Clear`. */
  children?: JSX.Element;
}

/**
 * A drag-and-drop target `<div>` (`data-dragging` while files are dragged over it). Clicking it
 * opens the file picker; when it holds no nested button or link, it becomes keyboard-focusable
 * (`role="button"`, `tabindex="0"`) and activates on Enter and Space.
 */
export type FileUploadDropzoneProps = PartProps<"Box", "div">;

/**
 * A `<button type="button">` that opens the native file picker dialog. Without JavaScript
 * the native file input receives focus and clicks over the same button face.
 */
export type FileUploadTriggerProps = NativeProps<"button">;

/**
 * The real native `<input type="file">`. Visible and directly usable without JavaScript; hidden
 * once `<lu-file-upload>` upgrades alongside a `Trigger`, while keeping its
 * `FileList` synced via `DataTransfer` for native form submission and constraint validation.
 */
export type FileUploadInputProps = Without<
  JSX.IntrinsicElements["input"],
  "type" | "value" | "id" | "name" | "form" | "accept" | "multiple" | "required" | "capture"
>;

/**
 * A `<button type="button">` that clears all selected files and syncs the native input's
 * `FileList`. Hidden while no files are selected and without JavaScript.
 */
export type FileUploadClearProps = NativeProps<"button">;

/**
 * The `<ul>` of selected files. Leave it empty on server-rendered pages and `<lu-file-upload>`
 * populates items automatically; pass `FileUpload.Item` children in an island for custom rows.
 */
export type FileUploadListProps = JSX.IntrinsicElements["ul"];

/** A `<li>` representing one selected file inside `FileUpload.List`. */
export type FileUploadItemProps = JSX.IntrinsicElements["li"] & {
  /** The `File` represented by this row, read by `ItemName`, `ItemSize` and `ItemRemove`. */
  file?: File;
};

/** A `<span>` showing the item's file name (or custom `children`). */
export type FileUploadItemNameProps = PartProps<"Inline", "span">;

/** A `<span>` showing the item's formatted file size (or custom `children`). */
export type FileUploadItemSizeProps = PartProps<"Inline", "span">;

/**
 * A `<button type="button">` that removes its `FileUpload.Item` from the selection and syncs
 * the native input's `FileList`. Empty buttons render a close mark in the default theme.
 */
export type FileUploadItemRemoveProps = NativeProps<"button">;

interface FileUploadContextValue {
  inputId: string;
  name: () => string | undefined;
  form: () => string | undefined;
  accept: () => string | undefined;
  multiple: () => boolean;
  required: () => boolean | undefined;
  disabled: () => boolean;
  capture: () => "user" | "environment" | boolean | undefined;
  removeLabel: () => string;
  lang: () => string | undefined;
  initialEmpty: boolean;
}

interface FileUploadItemContextValue {
  file: () => File | undefined;
}

const FileUploadContext = createContext<FileUploadContextValue>();
const FileUploadItemContext = createContext<FileUploadItemContextValue>();

function useFileUpload(part: string): FileUploadContextValue {
  const context = useContext(FileUploadContext);
  if (!context) throw notInside(`FileUpload.${part}`, "<FileUpload.Root>");
  return context;
}

function useFileUploadItem(part: string): FileUploadItemContextValue {
  const context = useContext(FileUploadItemContext);
  if (!context) throw notInside(`FileUpload.${part}`, "<FileUpload.Item>");
  return context;
}

/** Formats a byte count into a short human-readable string (`512 B`, `1.5 KB`, `12 MB`). */
function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit++;
  }
  const rounded = value >= 10 ? String(Math.round(value)) : value.toFixed(1).replace(/\.0$/, "");
  return `${rounded} ${units[unit]}`;
}

function Root({
  files,
  onFilesChange,
  onFileAccept,
  onFileReject,
  accept,
  multiple,
  maxFileSize,
  maxFiles,
  name,
  form,
  id,
  required,
  disabled,
  capture,
  removeLabel,
  children,
  "on:fileschange": nativeFilesChange,
  "on:fileaccept": nativeFileAccept,
  "on:filereject": nativeFileReject,
  ...rest
}: FileUploadRootProps) {
  fileUploadScript();
  const generated = useId();
  const field = useField();
  const host = ref<FileUploadElement>();
  const isDisabled = () => disabled === true || field?.disabled() === true;

  effect(() => {
    const next = files;
    const element = host();
    if (next !== undefined && element?.isConnected) element.files = next;
  });

  if (onFilesChange) {
    onFormReset(
      () => host()?.input ?? undefined,
      () => host()?.files ?? [],
      onFilesChange,
    );
  }

  const context: FileUploadContextValue = {
    inputId: useInputId(
      field,
      untrack(() => id),
      generated,
    ),
    name: () => name ?? field?.name(),
    form: () => form,
    accept: () => accept,
    multiple: () => multiple === true,
    required: () => required,
    disabled: isDisabled,
    capture: () => capture,
    lang: () => rest.lang,
    removeLabel: () => removeLabel ?? defaultRemoveLabel(labelLanguage(rest.lang)),
    initialEmpty: untrack(() => !files || files.length === 0),
  };

  const handleFilesChange = chained(
    () => nativeFilesChange,
    (event: CustomEvent<FileUploadFilesDetail>) => onFilesChange?.(event.detail.files),
  );
  const handleFileAccept = chained(
    () => nativeFileAccept,
    (event: CustomEvent<FileUploadFilesDetail>) => onFileAccept?.(event.detail.files),
  );
  const handleFileReject = chained(
    () => nativeFileReject,
    (event: CustomEvent<FileUploadRejectDetail>) => onFileReject?.(event.detail.rejections),
  );

  return (
    <FileUploadContext value={context}>
      <lu-file-upload
        {...rest}
        ref={host}
        accept={accept}
        multiple={multiple}
        max-file-size={maxFileSize}
        max-files={maxFiles}
        disabled={isDisabled() || undefined}
        data-disabled={isDisabled() ? "" : undefined}
        data-invalid={field?.invalid() ? "" : undefined}
        data-empty={context.initialEmpty ? "" : undefined}
        data-remove-label={removeLabel}
        on:fileschange={handleFilesChange}
        on:fileaccept={handleFileAccept}
        on:filereject={handleFileReject}
      >
        {children}
      </lu-file-upload>
    </FileUploadContext>
  );
}

function Dropzone({ children, ...rest }: FileUploadDropzoneProps) {
  const upload = useFileUpload("Dropzone");
  const field = useField();
  return (
    <Box
      {...rest}
      data-dropzone=""
      data-disabled={upload.disabled() ? "" : undefined}
      data-invalid={field?.invalid() ? "" : undefined}
    >
      {children}
    </Box>
  );
}

function Trigger({ children, ...rest }: FileUploadTriggerProps) {
  const upload = useFileUpload("Trigger");
  const ownDisabled = () => rest.disabled === true;
  return (
    <NativeButton
      type="button"
      {...rest}
      data-trigger=""
      inert={isServer || rest.inert}
      data-native-trigger={isServer && !rest.inert ? "" : undefined}
      data-own-disabled={ownDisabled() ? "" : undefined}
      disabled={upload.disabled() || rest.disabled || undefined}
    >
      {children}
    </NativeButton>
  );
}

function Input(props: FileUploadInputProps) {
  const upload = useFileUpload("Input");
  const field = useField();
  const capture = () => {
    const value = upload.capture();
    return value === true ? "" : value || undefined;
  };
  return (
    <span data-picker="">
      <input
        aria-invalid={field?.invalid() ? "true" : undefined}
        {...props}
        aria-labelledby={controlLabel(field, upload.inputId, props)}
        aria-describedby={describedBy(field, props["aria-describedby"])}
        type="file"
        id={upload.inputId}
        name={upload.name()}
        form={upload.form()}
        accept={upload.accept()}
        multiple={upload.multiple() || undefined}
        required={upload.required() || undefined}
        disabled={props.disabled || upload.disabled() || undefined}
        capture={capture() as JSX.IntrinsicElements["input"]["capture"]}
      />
      <span data-filename="">
        <span data-placeholder="">{noFileLabel(labelLanguage(props.lang ?? upload.lang()))}</span>
        <bdi data-selected="" />
      </span>
    </span>
  );
}

function Clear({ children, ...rest }: FileUploadClearProps) {
  const upload = useFileUpload("Clear");
  const ownDisabled = () => rest.disabled === true;
  return (
    <NativeButton
      type="button"
      hidden={upload.initialEmpty}
      {...rest}
      data-clear=""
      data-own-disabled={ownDisabled() ? "" : undefined}
      disabled={upload.disabled() || rest.disabled || undefined}
    >
      {children}
    </NativeButton>
  );
}

function List(props: FileUploadListProps) {
  const upload = useFileUpload("List");
  // Check presence without invoking a reactive `children` getter before hydration enters `<ul>`.
  const auto = !("children" in props);
  const { children, ...rest } = props;
  return (
    <ul
      hidden={auto && upload.initialEmpty ? true : undefined}
      {...rest}
      data-list=""
      data-auto-list={auto ? "" : undefined}
    >
      {children}
    </ul>
  );
}

function Item({ file, children, ...rest }: FileUploadItemProps) {
  useFileUpload("Item");
  const itemContext: FileUploadItemContextValue = {
    file: () => file,
  };
  return (
    <FileUploadItemContext value={itemContext}>
      <li
        {...rest}
        data-item=""
        data-file-name={file?.name}
        data-file-size={file !== undefined ? String(file.size) : undefined}
        data-file-modified={file !== undefined ? String(file.lastModified) : undefined}
      >
        {children}
      </li>
    </FileUploadItemContext>
  );
}

function ItemName({ children, ...rest }: FileUploadItemNameProps) {
  const item = useFileUploadItem("ItemName");
  return (
    <Inline {...rest} data-item-name="">
      {children ?? item.file()?.name}
    </Inline>
  );
}

function ItemSize({ children, ...rest }: FileUploadItemSizeProps) {
  const item = useFileUploadItem("ItemSize");
  const fallback = () => {
    const file = item.file();
    return file !== undefined ? formatFileSize(file.size) : undefined;
  };
  return (
    <Inline {...rest} data-item-size="">
      {children ?? fallback()}
    </Inline>
  );
}

function ItemRemove({ children, ...rest }: FileUploadItemRemoveProps) {
  const upload = useFileUpload("ItemRemove");
  const item = useFileUploadItem("ItemRemove");
  const ownDisabled = () => rest.disabled === true;
  const label = () => {
    const file = item.file();
    return file ? `${upload.removeLabel()} ${file.name}` : upload.removeLabel();
  };
  return (
    <NativeButton
      type="button"
      aria-label={label()}
      {...rest}
      data-item-remove=""
      data-own-disabled={ownDisabled() ? "" : undefined}
      disabled={upload.disabled() || rest.disabled || undefined}
    >
      {children}
    </NativeButton>
  );
}

/**
 * A dropzone and file picker built on a real native `<input type="file">`: works without
 * JavaScript in native forms, and adds drag-and-drop (`data-dragging`), client-side `accept` /
 * `maxFileSize` / `maxFiles` validation, `DataTransfer` syncing on removals and Clear, and Field
 * integration. Unstyled: style the parts through `class`, `[data-dragging]`, `[data-invalid]`,
 * `[data-disabled]` and `[data-empty]`.
 *
 * @example
 * <FileUpload.Root name="files" multiple accept=".pdf,image/*" class="lu-file-upload">
 *   <FileUpload.Dropzone>
 *     <p>Drop files here or</p>
 *     <FileUpload.Trigger class="lu-button">Choose files</FileUpload.Trigger>
 *   </FileUpload.Dropzone>
 *   <FileUpload.Input aria-label="Upload files" />
 *   <FileUpload.List />
 *   <FileUpload.Clear class="lu-button">Clear all</FileUpload.Clear>
 * </FileUpload.Root>
 */
export const FileUpload = {
  Root,
  Dropzone,
  Trigger,
  Input,
  Clear,
  List,
  Item,
  ItemName,
  ItemSize,
  ItemRemove,
};
