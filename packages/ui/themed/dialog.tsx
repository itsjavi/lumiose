import {
  Dialog as Base,
  type DialogPopupProps,
  type DialogTriggerProps as BaseTriggerProps,
  type DialogCloseProps as BaseCloseProps,
} from "@lumiose/ui/dialog";
import type { ButtonVariant } from "./button.tsx";

function Popup({ class: className, ...rest }: DialogPopupProps) {
  return <Base.Popup {...rest} class={["lu-dialog", className]} />;
}

export type DialogTriggerProps = BaseTriggerProps & { variant?: ButtonVariant };

function Trigger({ variant, class: className, ...rest }: DialogTriggerProps) {
  return <Base.Trigger {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export type DialogCloseProps = BaseCloseProps & { variant?: ButtonVariant };

function Close({ variant, class: className, ...rest }: DialogCloseProps) {
  return <Base.Close {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export const Dialog = { ...Base, Popup, Trigger, Close };
