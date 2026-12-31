import { OTPField as Base, type OTPFieldRootProps } from "@lumiose/ui/otp-field";

function Root({ class: className, ...rest }: OTPFieldRootProps) {
  return <Base.Root {...rest} class={["lu-otp-field", className]} />;
}

export const OTPField = { ...Base, Root };
