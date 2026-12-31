import { Clipboard as Base, type ClipboardRootProps } from "@lumiose/ui/clipboard";

function Root({ class: className, ...rest }: ClipboardRootProps) {
  return <Base.Root {...rest} class={["lu-clipboard", className]} />;
}

export const Clipboard = { ...Base, Root };
