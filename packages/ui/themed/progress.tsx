import { Progress as Base, type ProgressRootProps as BaseProps } from "@lumiose/ui/progress";

export type ProgressVariant = "circle";
export type ProgressRootProps = BaseProps & { variant?: ProgressVariant };

function Root({ variant, class: className, ...rest }: ProgressRootProps) {
  return (
    <Base.Root
      {...rest}
      class={[variant === "circle" ? "lu-progress-circle" : "lu-progress", className]}
    />
  );
}

export const Progress = { ...Base, Root };
