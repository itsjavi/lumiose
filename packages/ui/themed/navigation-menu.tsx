import { NavigationMenu as Base, type NavigationMenuRootProps } from "@lumiose/ui/navigation-menu";

function Root({ class: className, ...rest }: NavigationMenuRootProps) {
  return <Base.Root {...rest} class={["lu-navigation-menu", className]} />;
}

export const NavigationMenu = { ...Base, Root };
