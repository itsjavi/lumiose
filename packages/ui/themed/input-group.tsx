import { InputGroup as Base, type InputGroupRootProps } from "@lumiose/ui/input-group";

function Root({ class: className, ...rest }: InputGroupRootProps) {
  return <Base.Root {...rest} class={["lu-input-group", className]} />;
}

export const InputGroup = { ...Base, Root };
