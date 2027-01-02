import { Listbox as Base, type ListboxRootProps } from "@lumiose/ui/listbox";

function Root<Multiple extends boolean | undefined = false>({
  class: className,
  ...rest
}: ListboxRootProps<Multiple>) {
  return <Base.Root {...rest} class={["lu-listbox", className]} />;
}

export const Listbox = { ...Base, Root };
