// Pagination (decision-62, decision-91, TASK-631): page navigation landmark supporting both
// server-first `<a href>` links and interactive island `<button>` controls with zero client
// JavaScript. Root is a `<nav>` landmark (default `aria-label="Pagination"`), List is a `<ul>`,
// Item is an `<li>`, Link renders an `<a>` when `href` is set (omitting `href` with `role="link"`
// and `aria-disabled="true"` when disabled so it cannot navigate without JS) or a `<button
// type="button">` when `href` is omitted (natively `disabled` when disabled), Previous and Next
// wrap Link with default labels and `rel="prev"` / `rel="next"`, and Ellipsis is a hidden gap
// indicator. Zero client JavaScript and no core CSS of its own.
import { NativeButton, NativeLink, type NativeProps } from "../native.tsx";
import { Inline, type PartProps } from "../render.tsx";
import { paginationLabel, stepsLabels } from "../locale/labels.ts";
import { labelLanguage } from "../locale/language.ts";
import { createContext, Dynamic, useContext } from "lumiose";
import type { Without } from "../without.ts";

/**
 * `Pagination.Root` renders a `<nav>` landmark named in the page's language ("Pagination" in
 * English). Set `lang` to override it, or supply `aria-label` or `aria-labelledby` for a custom name.
 */
export type PaginationRootProps = JSX.IntrinsicElements["nav"];

/** `Pagination.List` renders a `<ul>` of pagination items. */
export type PaginationListProps = JSX.IntrinsicElements["ul"];

/** `Pagination.Item` renders an `<li>` around a page link, previous/next control, or ellipsis. */
export type PaginationItemProps = JSX.IntrinsicElements["li"];

type PageRenderer =
  | {
      /** A destination chooses link mode. Omit it for a button. */
      href: string;
      /** Forward the prepared props to the link or button for this page. */
      render?: NativeProps<"a">["render"];
      nativeButton?: never;
    }
  | {
      href?: undefined;
      render?: (p: JSX.IntrinsicElements["button"]) => JSX.Element;
      /** In button mode, set to false for a non-native button. */
      nativeButton?: true;
    }
  | {
      href?: undefined;
      render: (p: JSX.HTMLProps<HTMLElement>) => JSX.Element;
      nativeButton: false;
    }
  | { href?: string; render?: never; nativeButton?: never };

/**
 * `Pagination.Link` renders an `<a>` when `href` is set (omitting `href` with `role="link"` and
 * `aria-disabled="true"` when `disabled`) or a `<button type="button">` when `href` is omitted
 * (natively `disabled` when `disabled`).
 */
export type PaginationLinkProps = Without<JSX.IntrinsicElements["a"], symbol | "href"> &
  PageRenderer & {
    /** The control for the current page: sets `aria-current="page"` and `data-active`. */
    active?: boolean;
    /**
     * Disables navigation: omits `href` and sets `role="link"` and `aria-disabled="true"` on a link
     * (preventing navigation without JavaScript), or sets native `disabled` on a button.
     */
    disabled?: boolean;
  };

/**
 * `Pagination.Previous` renders the previous-page link or button, with a localized default label
 * ("Previous" in English) and `rel="prev"` on active anchor links.
 */
export type PaginationPreviousProps = Without<PaginationLinkProps, "active">;

/**
 * `Pagination.Next` renders the next-page link or button, with a localized default label
 * ("Next" in English) and `rel="next"` on active anchor links.
 */
export type PaginationNextProps = Without<PaginationLinkProps, "active">;

/**
 * `Pagination.Ellipsis` renders a `<span role="presentation" aria-hidden="true">` representing
 * skipped page numbers. Leave it empty for the default theme's ellipsis icon, or pass custom
 * children.
 */
export type PaginationEllipsisProps = PartProps<"Inline", "span">;

const PaginationLanguage = createContext<() => string | undefined>();

// Children are rendered explicitly: a spread does not pass them on (TASK-347).
function Root({ children, ...rest }: PaginationRootProps) {
  return (
    <PaginationLanguage value={() => rest.lang}>
      <nav
        {...rest}
        aria-label={
          rest["aria-label"] ??
          (rest["aria-labelledby"] ? undefined : paginationLabel(labelLanguage(rest.lang)))
        }
      >
        {children}
      </nav>
    </PaginationLanguage>
  );
}

function List({ children, ...rest }: PaginationListProps) {
  return <ul {...rest}>{children}</ul>;
}

function Item({ children, ...rest }: PaginationItemProps) {
  return <li {...rest}>{children}</li>;
}

function Link({ href, active, disabled, children, onClick, ...rest }: PaginationLinkProps) {
  const isDisabled = () => disabled === true;
  const isActive = () => active === true;
  const isLink = () => href !== undefined;
  const handleAnchorClick: PaginationLinkProps["onClick"] = (event) => {
    if (isDisabled()) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };
  return (
    <PageControl
      {...rest}
      component={isLink() ? NativeLink : NativeButton}
      data-page=""
      type={isLink() ? undefined : "button"}
      href={isLink() && !isDisabled() ? href : undefined}
      role={isLink() && isDisabled() ? (rest.role ?? "link") : rest.role}
      disabled={!isLink() && isDisabled() ? true : undefined}
      aria-current={isActive() ? "page" : rest["aria-current"]}
      aria-disabled={isLink() && isDisabled() ? "true" : rest["aria-disabled"]}
      data-active={isActive() ? "" : undefined}
      data-disabled={isDisabled() ? "" : undefined}
      onClick={
        isLink()
          ? onClick
            ? handleAnchorClick
            : undefined
          : (onClick as JSX.IntrinsicElements["button"]["onClick"])
      }
    >
      {children}
    </PageControl>
  );
}

function PageControl(props: Record<string, unknown> & { component: typeof NativeButton }) {
  const element = <Dynamic {...props} />;
  // Claim the link before a following sibling (for example Ellipsis).
  return typeof element === "function" ? element() : element;
}

function Previous({ children, disabled, ...rest }: PaginationPreviousProps) {
  const rootLang = useContext(PaginationLanguage);
  return (
    <Link
      {...rest}
      disabled={disabled}
      rel={rest.href !== undefined && !disabled ? (rest.rel ?? "prev") : rest.rel}
      data-action="previous"
    >
      {children ?? stepsLabels(labelLanguage(rest.lang ?? rootLang?.())).previous}
    </Link>
  );
}

function Next({ children, disabled, ...rest }: PaginationNextProps) {
  const rootLang = useContext(PaginationLanguage);
  return (
    <Link
      {...rest}
      disabled={disabled}
      rel={rest.href !== undefined && !disabled ? (rest.rel ?? "next") : rest.rel}
      data-action="next"
    >
      {children ?? stepsLabels(labelLanguage(rest.lang ?? rootLang?.())).next}
    </Link>
  );
}

function Ellipsis({ children, ...rest }: PaginationEllipsisProps) {
  return (
    <Inline role="presentation" aria-hidden="true" {...rest}>
      {children}
    </Inline>
  );
}

/**
 * Page navigation: Root, List, Item, Link, Previous, Next and Ellipsis. Renders a `<nav>` landmark
 * with server-first `<a href>` links (omitting `href` with `aria-disabled="true"` when disabled)
 * or interactive `<button type="button">` controls when `href` is omitted, with zero client
 * JavaScript.
 *
 * @example
 * <Pagination.Root class="lu-pagination">
 *   <Pagination.List>
 *     <Pagination.Item>
 *       <Pagination.Previous href="?page=1" disabled />
 *     </Pagination.Item>
 *     <Pagination.Item>
 *       <Pagination.Link href="?page=1" active>1</Pagination.Link>
 *     </Pagination.Item>
 *     <Pagination.Item>
 *       <Pagination.Link href="?page=2">2</Pagination.Link>
 *     </Pagination.Item>
 *     <Pagination.Item>
 *       <Pagination.Next href="?page=2" />
 *     </Pagination.Item>
 *   </Pagination.List>
 * </Pagination.Root>
 */
export const Pagination = { Root, List, Item, Link, Previous, Next, Ellipsis };
