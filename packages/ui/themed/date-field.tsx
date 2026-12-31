import { DateField as Base, type DateFieldRootProps } from "@lumiose/ui/date-field";

function Root({ class: className, ...rest }: DateFieldRootProps) {
  return <Base.Root {...rest} class={["lu-date-field", className]} />;
}

export const DateField = { ...Base, Root };
