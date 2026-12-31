import { Marquee as Base, type MarqueeRootProps } from "@lumiose/ui/marquee";

function Root({ class: className, ...rest }: MarqueeRootProps) {
  return <Base.Root {...rest} class={["lu-marquee", className]} />;
}

export const Marquee = { ...Base, Root };
