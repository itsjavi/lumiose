import {
  Box,
  FooterPart,
  HeaderPart,
  Subheading,
  TextPart,
  type PartProps,
} from "@lumiose/ui/internal/themed";

// The default theme's Card (themed/card.css), copied into the app by `lumiose ui add card`. It has
// no headless primitive: this file is the whole component, and it is yours to edit. The theme
// identifies the parts by their data attributes so changing the tag keeps the styling.

/** The card's surface: a `<div class="lu-card">`, then your `class`. */
function Root({ class: className, children, ...rest }: PartProps<"Box", "div">) {
  return (
    <Box {...rest} class={["lu-card", className]}>
      {children}
    </Box>
  );
}

/**
 * The top band, for the Title and the Description: a `<header>`. `role="none"` keeps it from
 * becoming the page's banner landmark.
 */
function Header({ children, ...rest }: PartProps<"Header", "header">) {
  return (
    <HeaderPart role="none" {...rest} data-header="">
      {children}
    </HeaderPart>
  );
}

/** The card's heading: an `<h3>`. Set render for a different level. */
function Title({ children, ...rest }: PartProps<"Title", "h3">) {
  return (
    <Subheading {...rest} data-title="">
      {children}
    </Subheading>
  );
}

/** A line under the Title, in muted text: a `<p>`. */
function Description({ children, ...rest }: PartProps<"Text", "p">) {
  return (
    <TextPart {...rest} data-description="">
      {children}
    </TextPart>
  );
}

/** The body: a `<div>`, padded like the header and the footer. */
function Content({ children, ...rest }: PartProps<"Box", "div">) {
  return <Box {...rest}>{children}</Box>;
}

/**
 * The bottom band, for actions, aligned to the end: a `<footer>`. `role="none"` keeps it from
 * becoming a contentinfo landmark next to the page's own footer.
 */
function Footer({ children, ...rest }: PartProps<"Footer", "footer">) {
  return (
    <FooterPart role="none" {...rest} data-footer="">
      {children}
    </FooterPart>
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
