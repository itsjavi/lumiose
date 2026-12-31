import { AngleSlider as Base, type AngleSliderRootProps } from "@lumiose/ui/angle-slider";

function Root({ class: className, ...rest }: AngleSliderRootProps) {
  return <Base.Root {...rest} class={["lu-angle-slider", className]} />;
}

export const AngleSlider = { ...Base, Root };
