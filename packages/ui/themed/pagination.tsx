import { Pagination as Base, type PaginationRootProps } from "@lumiose/ui/pagination";

function Root({ class: className, ...rest }: PaginationRootProps) {
  return <Base.Root {...rest} class={["lu-pagination", className]} />;
}

export const Pagination = { ...Base, Root };
