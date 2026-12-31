import {
  Drawer as Base,
  type DrawerPopupProps,
  type DrawerTriggerProps as BaseTriggerProps,
  type DrawerCloseProps as BaseCloseProps,
} from "@lumiose/ui/drawer";
import type { ButtonVariant } from "./button.tsx";

function Popup({ class: className, ...rest }: DrawerPopupProps) {
  return <Base.Popup {...rest} class={["lu-drawer", className]} />;
}

export type DrawerTriggerProps = BaseTriggerProps & { variant?: ButtonVariant };

function Trigger({ variant, class: className, ...rest }: DrawerTriggerProps) {
  return <Base.Trigger {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export type DrawerCloseProps = BaseCloseProps & { variant?: ButtonVariant };

function Close({ variant, class: className, ...rest }: DrawerCloseProps) {
  return <Base.Close {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export const Drawer = { ...Base, Popup, Trigger, Close };
