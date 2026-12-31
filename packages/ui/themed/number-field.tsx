import { NumberField as Base, type NumberFieldRootProps } from "@lumiose/ui/number-field";

function Root({ class: className, ...rest }: NumberFieldRootProps) {
  return <Base.Root {...rest} class={["lu-number-field", className]} />;
}

export const NumberField = { ...Base, Root };
