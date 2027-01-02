import {
  Tooltip as Base,
  type TooltipPopupProps,
  type TooltipTriggerProps as BaseTriggerProps,
} from "@lumiose/ui/tooltip";
import type { ButtonVariant } from "./button.tsx";

function Popup({ class: className, ...rest }: TooltipPopupProps) {
  return <Base.Popup {...rest} class={["lu-tooltip", className]} />;
}

export type TooltipTriggerProps = BaseTriggerProps & { variant?: ButtonVariant };

function Trigger({ variant, class: className, ...rest }: TooltipTriggerProps) {
  return (
    <Base.Trigger
      {...rest}
      class={[
        (rest.render == null || rest.render === "button" || variant !== undefined) && "lu-button",
        className,
      ]}
      data-variant={variant}
    />
  );
}

export const Tooltip = { ...Base, Popup, Trigger };
