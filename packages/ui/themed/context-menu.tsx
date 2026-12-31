import { ContextMenu as Base, type ContextMenuPopupProps } from "@lumiose/ui/context-menu";

function Popup({ class: className, ...rest }: ContextMenuPopupProps) {
  return <Base.Popup {...rest} class={["lu-menu", className]} />;
}

export const ContextMenu = { ...Base, Popup };
