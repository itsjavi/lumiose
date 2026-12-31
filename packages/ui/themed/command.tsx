import {
  Command as Base,
  type CommandRootProps,
  type CommandTriggerProps as BaseTriggerProps,
} from "@lumiose/ui/command";
import type { ButtonVariant } from "./button.tsx";

function Root({ class: className, ...rest }: CommandRootProps) {
  return <Base.Root {...rest} class={["lu-command", className]} />;
}

export type CommandTriggerProps = BaseTriggerProps & { variant?: ButtonVariant };

function Trigger({ variant, class: className, ...rest }: CommandTriggerProps) {
  return <Base.Trigger {...rest} class={["lu-button", className]} data-variant={variant} />;
}

export const Command = { ...Base, Root, Trigger };
