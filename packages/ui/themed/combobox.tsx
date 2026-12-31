import { Combobox as Base, type ComboboxRootProps } from "@lumiose/ui/combobox";

function Root<Multiple extends boolean | undefined = false>({
  class: className,
  ...rest
}: ComboboxRootProps<Multiple>) {
  return <Base.Root {...rest} class={["lu-combobox", className]} />;
}

export const Combobox = { ...Base, Root };
