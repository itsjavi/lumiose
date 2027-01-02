// Breadcrumb (decision-62, decision-91, TASK-631): a hierarchical trail of links showing the
// current page's location, after the WAI-ARIA breadcrumb pattern. Root is a `<nav>` landmark
// (default `aria-label="Breadcrumb"`), List is an ordered `<ol>`, Item is an `<li>`, Link is an
// `<a>`, Page is a `<span aria-current="page">`, Separator is an `<li role="presentation"
// aria-hidden="true">` (hidden from assistive technology so the list count covers only items), and
// Ellipsis is a `<span role="presentation" aria-hidden="true">` for collapsed trails. Zero client
// JavaScript and no core CSS of its own.

import { NativeLink, type NativeProps } from "../native.tsx";
import { Inline, type PartProps } from "../render.tsx";
import { breadcrumbLabel } from "../locale/labels.ts";
import { labelLanguage } from "../locale/language.ts";

/**
 * `Breadcrumb.Root` renders a `<nav>` landmark named in the page's language ("Breadcrumb" in
 * English). Set `lang` to override it, or supply `aria-label` or `aria-labelledby` for a custom name.
 */
export type BreadcrumbRootProps = JSX.IntrinsicElements["nav"];

/** `Breadcrumb.List` renders an `<ol>` of breadcrumb items and separators. */
export type BreadcrumbListProps = JSX.IntrinsicElements["ol"];

/** `Breadcrumb.Item` renders an `<li>` holding a link, the current page, or an ellipsis. */
export type BreadcrumbItemProps = JSX.IntrinsicElements["li"];

/** `Breadcrumb.Link` renders an `<a>` to an ancestor page in the trail. */
export type BreadcrumbLinkProps = NativeProps<"a">;

/**
 * `Breadcrumb.Page` renders a `<span aria-current="page">` for the current page at the end of the
 * trail.
 */
export type BreadcrumbPageProps = PartProps<"Inline", "span">;

/**
 * `Breadcrumb.Separator` renders an `<li role="presentation" aria-hidden="true">` between items.
 * Leave it empty to use the default theme's RTL-mirrored chevron, or pass custom children (`/`).
 */
export type BreadcrumbSeparatorProps = JSX.IntrinsicElements["li"];

/**
 * `Breadcrumb.Ellipsis` renders a `<span role="presentation" aria-hidden="true">` representing
 * collapsed items in a long trail. Leave it empty for the default theme's ellipsis icon, or pass
 * custom children.
 */
export type BreadcrumbEllipsisProps = PartProps<"Inline", "span">;

// Children are rendered explicitly: a spread does not pass them on (TASK-347).
function Root({ children, ...rest }: BreadcrumbRootProps) {
  return (
    <nav
      {...rest}
      aria-label={
        rest["aria-label"] ??
        (rest["aria-labelledby"] ? undefined : breadcrumbLabel(labelLanguage(rest.lang)))
      }
    >
      {children}
    </nav>
  );
}

function List({ children, ...rest }: BreadcrumbListProps) {
  return <ol {...rest}>{children}</ol>;
}

function Item({ children, ...rest }: BreadcrumbItemProps) {
  return <li {...rest}>{children}</li>;
}

function Link({ children, ...rest }: BreadcrumbLinkProps) {
  return (
    <NativeLink {...rest} data-link="">
      {children}
    </NativeLink>
  );
}

function Page({ children, ...rest }: BreadcrumbPageProps) {
  return (
    <Inline {...rest} aria-current={rest["aria-current"] ?? "page"}>
      {children}
    </Inline>
  );
}

function Separator({ children, ...rest }: BreadcrumbSeparatorProps) {
  return (
    <li role="presentation" aria-hidden="true" {...rest}>
      {children}
    </li>
  );
}

function Ellipsis({ children, ...rest }: BreadcrumbEllipsisProps) {
  return (
    <Inline role="presentation" aria-hidden="true" {...rest} data-ellipsis="">
      {children}
    </Inline>
  );
}

/**
 * A breadcrumb trail: Root, List, Item, Link, Page, Separator and Ellipsis. A `<nav>` landmark
 * with ordered-list semantics, `aria-current="page"` on the current page, and `aria-hidden`
 * separators, with zero client JavaScript.
 *
 * @example
 * <Breadcrumb.Root class="lu-breadcrumb">
 *   <Breadcrumb.List>
 *     <Breadcrumb.Item>
 *       <Breadcrumb.Link href="/">Home</Breadcrumb.Link>
 *     </Breadcrumb.Item>
 *     <Breadcrumb.Separator />
 *     <Breadcrumb.Item>
 *       <Breadcrumb.Page>Breadcrumb</Breadcrumb.Page>
 *     </Breadcrumb.Item>
 *   </Breadcrumb.List>
 * </Breadcrumb.Root>
 */
export const Breadcrumb = { Root, List, Item, Link, Page, Separator, Ellipsis };
