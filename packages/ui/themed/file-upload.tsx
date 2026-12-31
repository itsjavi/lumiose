import {
  FileUpload as Base,
  type FileUploadRootProps,
  type FileUploadTriggerProps as BaseTriggerProps,
  type FileUploadClearProps as BaseClearProps,
} from "@lumiose/ui/file-upload";
import type { ButtonVariant } from "./button.tsx";

function Root({ class: className, ...rest }: FileUploadRootProps) {
  return <Base.Root {...rest} class={["lu-file-upload", className]} />;
}

export type FileUploadTriggerProps = BaseTriggerProps & { variant?: ButtonVariant };

function Trigger({ variant, class: className, ...rest }: FileUploadTriggerProps) {
  return <Base.Trigger {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export type FileUploadClearProps = BaseClearProps & { variant?: ButtonVariant };

function Clear({ variant, class: className, ...rest }: FileUploadClearProps) {
  return <Base.Clear {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export const FileUpload = { ...Base, Root, Trigger, Clear };
