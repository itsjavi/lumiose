import { CheckboxGroup as Base, type CheckboxGroupProps } from "@lumiose/ui/checkbox-group";

export function CheckboxGroup({ class: className, ...rest }: CheckboxGroupProps) {
  return <Base {...rest} class={["lu-fieldset", className]} />;
}
