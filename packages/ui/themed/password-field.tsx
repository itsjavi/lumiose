import { PasswordField as Base, type PasswordFieldRootProps } from "@lumiose/ui/password-field";

function Root({ class: className, ...rest }: PasswordFieldRootProps) {
  return <Base.Root {...rest} class={["lu-password-field", className]} />;
}

export const PasswordField = { ...Base, Root };
