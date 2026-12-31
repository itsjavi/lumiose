import { Collapsible as Base, type CollapsibleRootProps } from "@lumiose/ui/collapsible";

function Root({ class: className, ...rest }: CollapsibleRootProps) {
  return <Base.Root {...rest} class={["lu-collapsible", className]} />;
}

export const Collapsible = { ...Base, Root };
