// The default theme's Card (themed/card.css), copied into the app by `lumiose ui add card`. It has
// no headless primitive: this file is the whole component, and it is yours to edit. The theme
// styles the parts by their elements: the header, the footer, and the content between them.

type Props<Tag extends keyof JSX.IntrinsicElements> = JSX.IntrinsicElements[Tag];

/** The card's surface: a `<div class="lu-card">`, then your `class`. */
function Root({ class: className, children, ...rest }: Props<"div">) {
  return (
    <div {...rest} class={["lu-card", className]}>
      {children}
    </div>
  );
}

/**
 * The top band, for the Title and the Description: a `<header>`. `role="none"` keeps it from
 * becoming the page's banner landmark.
 */
function Header({ children, ...rest }: Props<"header">) {
  return (
    <header role="none" {...rest} data-header="">
      {children}
    </header>
  );
}

/** The card's heading: an `<h3>`. Edit your copy for another level. */
function Title({ children, ...rest }: Props<"h3">) {
  return (
    <h3 {...rest} data-title="">
      {children}
    </h3>
  );
}

/** A line under the Title, in muted text: a `<p>`. */
function Description({ children, ...rest }: Props<"p">) {
  return (
    <p {...rest} data-description="">
      {children}
    </p>
  );
}

/** The body: a `<div>`, padded like the header and the footer. */
function Content({ children, ...rest }: Props<"div">) {
  return <div {...rest}>{children}</div>;
}

/**
 * The bottom band, for actions, aligned to the end: a `<footer>`. `role="none"` keeps it from
 * becoming a contentinfo landmark next to the page's own footer.
 */
function Footer({ children, ...rest }: Props<"footer">) {
  return (
    <footer role="none" {...rest} data-footer="">
      {children}
    </footer>
  );
}

/**
 * A card: a surface with an optional header, content and footer.
 *
 * @example
 * <Card.Root>
 *   <Card.Header>
 *     <Card.Title>Production</Card.Title>
 *     <Card.Description>Deployed 2 minutes ago</Card.Description>
 *   </Card.Header>
 *   <Card.Content>All health checks are passing.</Card.Content>
 *   <Card.Footer>
 *     <Button variant="primary">Promote</Button>
 *   </Card.Footer>
 * </Card.Root>
 */
export const Card = { Root, Header, Title, Description, Content, Footer };
