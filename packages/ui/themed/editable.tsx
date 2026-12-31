import { Editable as Base, type EditableRootProps } from "@lumiose/ui/editable";

function Root({ class: className, ...rest }: EditableRootProps) {
  return <Base.Root {...rest} class={["lu-editable", className]} />;
}

export const Editable = { ...Base, Root };
