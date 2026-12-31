import { Textarea as Base, type TextareaProps } from "@lumiose/ui/textarea";

export function Textarea({ class: className, ...rest }: TextareaProps) {
  return <Base {...rest} class={["lu-textarea", className]} />;
}
