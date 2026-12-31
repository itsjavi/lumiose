import { Spinner as Base, type SpinnerProps as BaseProps } from "@lumiose/ui/spinner";

export type SpinnerSize = "sm" | "md" | "lg";
export type SpinnerProps = BaseProps & { size?: SpinnerSize };

export function Spinner({ size, class: className, ...rest }: SpinnerProps) {
  return <Base {...rest} class={["lu-spinner", className]} data-size={size} />;
}
