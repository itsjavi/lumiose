import { Tabs as Base, type TabsRootProps } from "@lumiose/ui/tabs";

function Root({ class: className, ...rest }: TabsRootProps) {
  return <Base.Root {...rest} class={["lu-tabs", className]} />;
}

export const Tabs = { ...Base, Root };
