import { Meter as Base, type MeterRootProps } from "@lumiose/ui/meter";

function Root({ class: className, ...rest }: MeterRootProps) {
  return <Base.Root {...rest} class={["lu-meter", className]} />;
}

export const Meter = { ...Base, Root };
