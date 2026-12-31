import { Accordion as Base, type AccordionRootProps } from "@lumiose/ui/accordion";

function Root({ class: className, ...rest }: AccordionRootProps) {
  return <Base.Root {...rest} class={["lu-accordion", className]} />;
}

export const Accordion = { ...Base, Root };
