import { Separator as Base, type SeparatorProps } from "@lumiose/ui/separator";

export function Separator({ class: className, ...rest }: SeparatorProps) {
  return <Base {...rest} class={["lu-separator", className]} />;
}
