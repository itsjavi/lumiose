import { Field as Base, type FieldRootProps, type FieldControlProps } from "@lumiose/ui/field";

function Root({ class: className, ...rest }: FieldRootProps) {
  return <Base.Root {...rest} class={["lu-field", className]} />;
}

function Control({ class: className, ...rest }: FieldControlProps) {
  return <Base.Control {...rest} class={["lu-input", className]} />;
}

export const Field = { ...Base, Root, Control };
