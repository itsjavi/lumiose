import { ColorField as Base, type ColorFieldRootProps } from "@lumiose/ui/color-field";

function Root({ class: className, ...rest }: ColorFieldRootProps) {
  return <Base.Root {...rest} class={["lu-color-field", className]} />;
}

export const ColorField = { ...Base, Root };
