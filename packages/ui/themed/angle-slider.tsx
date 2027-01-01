import {
  AngleSlider as Base,
  type AngleSliderRootProps as BaseProps,
} from "@lumiose/ui/angle-slider";

export type AngleSliderVariant = "ring" | "dial";
export type AngleSliderRootProps = BaseProps & { variant?: AngleSliderVariant };

function Root({ variant, class: className, ...rest }: AngleSliderRootProps) {
  return <Base.Root {...rest} class={["lu-angle-slider", className]} data-variant={variant} />;
}

export const AngleSlider = { ...Base, Root };
