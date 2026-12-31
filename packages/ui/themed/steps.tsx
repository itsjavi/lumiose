import { Steps as Base, type StepsRootProps } from "@lumiose/ui/steps";

function Root({ class: className, ...rest }: StepsRootProps) {
  return <Base.Root {...rest} class={["lu-steps", className]} />;
}

export const Steps = { ...Base, Root };
