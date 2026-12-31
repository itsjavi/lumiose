import { useContext } from "lumiose";
import {
  Menu as Base,
  MenuContext,
  type MenuPopupProps,
  type MenuTriggerProps as BaseTriggerProps,
} from "@lumiose/ui/menu";
import type { ButtonVariant } from "./button.tsx";

function Popup({ class: className, ...rest }: MenuPopupProps) {
  return <Base.Popup {...rest} class={["lu-menu", className]} />;
}

export type MenuTriggerProps = BaseTriggerProps & { variant?: ButtonVariant };

function Trigger({ variant, class: className, ...rest }: MenuTriggerProps) {
  // The bar styles its own top-level triggers.
  if (useContext(MenuContext)?.menubar) return <Base.Trigger {...rest} class={className} />;
  return <Base.Trigger {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export const Menu = { ...Base, Popup, Trigger };
