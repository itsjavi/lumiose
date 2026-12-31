import {
  Toast as Base,
  type ToastRootProps,
  type ToastViewportProps,
  type ToastActionProps as BaseActionProps,
} from "@lumiose/ui/toast";
import type { ButtonVariant } from "./button.tsx";

function Root({ class: className, ...rest }: ToastRootProps) {
  return <Base.Root {...rest} class={["lu-toast", className]} />;
}

function Viewport({ class: className, ...rest }: ToastViewportProps) {
  return <Base.Viewport {...rest} class={["lu-toast-viewport", className]} />;
}

export type ToastActionProps = BaseActionProps & { variant?: ButtonVariant };

function Action({ variant, class: className, ...rest }: ToastActionProps) {
  return <Base.Action {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export const Toast = { ...Base, Root, Viewport, Action };
