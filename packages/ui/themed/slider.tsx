import { Slider as Base, type SliderValue, type SliderRootProps } from "@lumiose/ui/slider";

function Root<V extends SliderValue = number>({ class: className, ...rest }: SliderRootProps<V>) {
  return <Base.Root {...rest} class={["lu-slider", className]} />;
}

export const Slider = { ...Base, Root };
