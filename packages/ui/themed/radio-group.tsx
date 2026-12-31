import {
  Radio as Base,
  RadioGroup as BaseGroup,
  type RadioGroupProps,
  type RadioRootProps,
} from "@lumiose/ui/radio-group";

function Root({ class: className, ...rest }: RadioRootProps) {
  return <Base.Root {...rest} class={["lu-radio", className]} />;
}

export const Radio = { ...Base, Root };

export function RadioGroup({ class: className, ...rest }: RadioGroupProps) {
  return <BaseGroup {...rest} class={["lu-fieldset", className]} />;
}
