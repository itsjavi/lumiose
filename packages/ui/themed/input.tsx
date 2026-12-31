import { Input as Base, type InputProps } from "@lumiose/ui/input";

export function Input({ class: className, ...rest }: InputProps) {
  return <Base {...rest} class={["lu-input", className]} />;
}
