import { ToggleGroup as Base, type ToggleGroupProps } from "@lumiose/ui/toggle-group";

export function ToggleGroup({ class: className, ...rest }: ToggleGroupProps) {
  return <Base {...rest} class={["lu-toggle-group", className]} />;
}
