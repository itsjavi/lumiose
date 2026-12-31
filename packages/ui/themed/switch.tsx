import { Switch as Base, type SwitchRootProps } from "@lumiose/ui/switch";

function Root({ class: className, ...rest }: SwitchRootProps) {
  return <Base.Root {...rest} class={["lu-switch", className]} />;
}

export const Switch = { ...Base, Root };
