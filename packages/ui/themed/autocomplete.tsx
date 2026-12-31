import { Autocomplete as Base, type AutocompleteRootProps } from "@lumiose/ui/autocomplete";

function Root({ class: className, ...rest }: AutocompleteRootProps) {
  return <Base.Root {...rest} class={["lu-combobox", className]} />;
}

export const Autocomplete = { ...Base, Root };
