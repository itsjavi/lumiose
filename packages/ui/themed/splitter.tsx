import { Splitter as Base, type SplitterRootProps } from "@lumiose/ui/splitter";

function Root({ class: className, ...rest }: SplitterRootProps) {
  return <Base.Root {...rest} class={["lu-splitter", className]} />;
}

export const Splitter = { ...Base, Root };
