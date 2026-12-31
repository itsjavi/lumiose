import {
  InlineAutocomplete as Base,
  type InlineAutocompleteRootProps,
  type InlineAutocompleteInputProps,
  type InlineAutocompleteTextareaProps,
} from "@lumiose/ui/inline-autocomplete";

function Root({ class: className, ...rest }: InlineAutocompleteRootProps) {
  return <Base.Root {...rest} class={["lu-inline-autocomplete", className]} />;
}

function Input({ class: className, ...rest }: InlineAutocompleteInputProps) {
  return <Base.Input {...rest} class={["lu-input", className]} />;
}

function Textarea({ class: className, ...rest }: InlineAutocompleteTextareaProps) {
  return <Base.Textarea {...rest} class={["lu-textarea", className]} />;
}

export const InlineAutocomplete = { ...Base, Root, Input, Textarea };
