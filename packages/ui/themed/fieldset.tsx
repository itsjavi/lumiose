import { Fieldset as Base, type FieldsetRootProps } from "@lumiose/ui/fieldset";

function Root({ class: className, ...rest }: FieldsetRootProps) {
  return <Base.Root {...rest} class={["lu-fieldset", className]} />;
}

export const Fieldset = { ...Base, Root };
