import { Breadcrumb as Base, type BreadcrumbRootProps } from "@lumiose/ui/breadcrumb";

function Root({ class: className, ...rest }: BreadcrumbRootProps) {
  return <Base.Root {...rest} class={["lu-breadcrumb", className]} />;
}

export const Breadcrumb = { ...Base, Root };
