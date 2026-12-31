import { Menubar as Base, type MenubarProps } from "@lumiose/ui/menubar";

export function Menubar({ class: className, ...rest }: MenubarProps) {
  return <Base {...rest} class={["lu-menubar", className]} />;
}
