import {
  Popover as Base,
  type PopoverPopupProps,
  type PopoverTriggerProps as BaseTriggerProps,
  type PopoverCloseProps as BaseCloseProps,
} from "@lumiose/ui/popover";
import type { ButtonVariant } from "./button.tsx";

function Popup({ class: className, ...rest }: PopoverPopupProps) {
  return <Base.Popup {...rest} class={["lu-popover", className]} />;
}

export type PopoverTriggerProps = BaseTriggerProps & { variant?: ButtonVariant };

function Trigger({ variant, class: className, ...rest }: PopoverTriggerProps) {
  return <Base.Trigger {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export type PopoverCloseProps = BaseCloseProps & { variant?: ButtonVariant };

function Close({ variant, class: className, ...rest }: PopoverCloseProps) {
  return <Base.Close {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export const Popover = { ...Base, Popup, Trigger, Close };
