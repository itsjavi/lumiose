import { ScrollArea as Base, type ScrollAreaRootProps } from "@lumiose/ui/scroll-area";

function Root({ class: className, ...rest }: ScrollAreaRootProps) {
  return <Base.Root {...rest} class={["lu-scroll-area", className]} />;
}

export const ScrollArea = { ...Base, Root };
