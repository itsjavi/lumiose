import {
  Toolbar as Base,
  type ToolbarRootProps,
  type ToolbarInputProps,
  type ToolbarButtonProps as BaseButtonProps,
} from "@lumiose/ui/toolbar";
import type { ButtonVariant } from "./button.tsx";

function Root({ class: className, ...rest }: ToolbarRootProps) {
  return <Base.Root {...rest} class={["lu-toolbar", className]} />;
}

function Input({ class: className, ...rest }: ToolbarInputProps) {
  return <Base.Input {...rest} class={["lu-input", className]} />;
}

export type ToolbarButtonProps = BaseButtonProps & { variant?: ButtonVariant };

function Button({ variant, class: className, ...rest }: ToolbarButtonProps) {
  return <Base.Button {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export const Toolbar = { ...Base, Root, Input, Button };
