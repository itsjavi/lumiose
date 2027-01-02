import { Dynamic } from "lumiose";

type Box = JSX.IntrinsicElements["div"];

function Root({ class: className, children, ...rest }: Box) {
  return (
    <div {...rest} class={["lu-empty", className]}>
      {children}
    </div>
  );
}

function Header({ children, ...rest }: JSX.IntrinsicElements["header"]) {
  return (
    <header role="none" {...rest}>
      {children}
    </header>
  );
}

function Media({
  variant,
  children,
  ...rest
}: Box & {
  /** Give a small icon a muted background. Omit for plain media. */
  variant?: "icon";
}) {
  return (
    <div {...rest} data-variant={variant}>
      {children}
    </div>
  );
}

type Heading = JSX.IntrinsicElements["h3"];
type TitleProps = Heading & {
  /** Change the heading level or forward the prepared props to a custom element. */
  render?:
    | "h1"
    | "h2"
    | "h3"
    | "h4"
    | "h5"
    | "h6"
    | "p"
    | "div"
    | "span"
    | ((props: Heading) => JSX.Element);
};

function Title({ render, children, ...rest }: TitleProps) {
  return (
    <Dynamic
      {...rest}
      component={render ?? "h3"}
      innerHTML={undefined}
      textContent={undefined}
      srcdoc={undefined}
      data-title=""
    >
      {children}
    </Dynamic>
  );
}

function Description({ children, ...rest }: JSX.IntrinsicElements["p"]) {
  return (
    <p {...rest} data-description="">
      {children}
    </p>
  );
}

function Content({ children, ...rest }: Box) {
  return <div {...rest}>{children}</div>;
}

export const Empty = { Root, Header, Media, Title, Description, Content };
