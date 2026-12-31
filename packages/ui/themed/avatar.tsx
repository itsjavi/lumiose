import { Avatar as Base, type AvatarRootProps } from "@lumiose/ui/avatar";

function Root({ class: className, ...rest }: AvatarRootProps) {
  return <Base.Root {...rest} class={["lu-avatar", className]} />;
}

export const Avatar = { ...Base, Root };
