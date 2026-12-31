import { Toggle as Base, type ToggleProps } from "@lumiose/ui/toggle";

export function Toggle({ class: className, ...rest }: ToggleProps) {
  return <Base {...rest} class={["lu-toggle", className]} />;
}
