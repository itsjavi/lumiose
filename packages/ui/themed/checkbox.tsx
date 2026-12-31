import { Checkbox as Base, type CheckboxRootProps } from "@lumiose/ui/checkbox";

function Root({ class: className, ...rest }: CheckboxRootProps) {
  return <Base.Root {...rest} class={["lu-checkbox", className]} />;
}

export const Checkbox = { ...Base, Root };
