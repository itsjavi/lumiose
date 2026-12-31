import { Select as Base, type SelectRootProps } from "@lumiose/ui/select";

function Root({ class: className, ...rest }: SelectRootProps) {
  return <Base.Root {...rest} class={["lu-select", className]} />;
}

export const Select = { ...Base, Root };
