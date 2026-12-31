import { Alert as Base, type AlertRootProps as BaseProps } from "@lumiose/ui/alert";

export type AlertVariant = "info" | "success" | "warning" | "destructive";
export type AlertRootProps = BaseProps & { variant?: AlertVariant };

function Root({ variant, class: className, ...rest }: AlertRootProps) {
  return <Base.Root {...rest} class={["lu-alert", className]} data-variant={variant} />;
}

export const Alert = { ...Base, Root };
