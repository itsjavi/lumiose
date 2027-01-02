// A render callback receives element props, after the part has consumed its own options.
// JSX spread keeps getters live. Keep the same property descriptors when composing two
// sources that need more than the usual last-write-wins rule.
import { computed, Dynamic, isServer } from "lumiose";
import { chained } from "./batched.ts";

type Props = Record<string, unknown>;
type Listener = (event: Event) => void;

function styleText(style: unknown): string {
  return typeof style === "string"
    ? style
    : Object.entries(style ?? {})
        .filter(([, value]) => value != null)
        .map(([name, value]) => `${name}: ${value}`)
        .join("; ");
}

function combine(key: string, first: () => unknown, last: () => unknown): () => unknown {
  if (key === "class") return () => [first(), last()];
  if (key === "style")
    return () => {
      const a = first(),
        b = last();
      return typeof a === "string" || typeof b === "string"
        ? `${styleText(a)}; ${styleText(b)}`
        : Object.assign({}, a, b);
    };
  if (key === "aria-describedby")
    return () =>
      [...new Set([first(), last()].filter(Boolean).join(" ").split(/\s+/))].join(" ") || undefined;
  if (key === "attach") return computed(() => [first(), last()].flat());
  // A batched event wrapper would flush pending effects before the element is connected.
  if (key === "ref") {
    const assign = (node: HTMLElement) => {
      try {
        (last() as JSX.Ref<HTMLElement> | undefined)?.(node);
      } finally {
        (first() as JSX.Ref<HTMLElement> | undefined)?.(node);
      }
    };
    return () => assign;
  }
  if (/^on[:A-Z]/.test(key)) {
    const call = chained(
      () => last() as Listener | undefined,
      function (this: unknown, event: Event) {
        (first() as Listener | undefined)?.call(this, event);
      },
    );
    return () => call;
  }
  return last;
}

const reserved = new Set([
  "render",
  "nativebutton",
  "component",
  "innerhtml",
  "textcontent",
  "srcdoc",
]);

/** Merge defaults, caller props and wiring without reading reactive values during setup. */
export function mergePartProps(...sources: Props[]): Props {
  const values = new Map<string, () => unknown>();
  for (const source of sources) {
    for (const key of Object.keys(source)) {
      if (reserved.has(key.toLowerCase())) continue;
      const previous = values.get(key);
      const read = () => source[key];
      values.set(key, previous ? combine(key, previous, read) : read);
    }
  }
  const props: Props = {};
  for (const [key, read] of values) {
    Object.defineProperty(props, key, {
      enumerable: true,
      configurable: true,
      // A client computed runs outside the current context provider. Let the
      // element's insertion effect own its children and their reactive reads.
      get: key === "children" && isServer ? computed(read) : read,
    });
  }
  return props;
}

// Dynamic's string path creates a new node. Give it a compiled template instead so an
// island claims the existing node, preserving focus and input made before hydration.
const elements = {
  div: (p: Props) => <div {...p} />,
  span: (p: Props) => <span {...p} />,
  h1: (p: Props) => <h1 {...p} />,
  h2: (p: Props) => <h2 {...p} />,
  h3: (p: Props) => <h3 {...p} />,
  h4: (p: Props) => <h4 {...p} />,
  h5: (p: Props) => <h5 {...p} />,
  h6: (p: Props) => <h6 {...p} />,
  p: (p: Props) => <p {...p} />,
  section: (p: Props) => <section {...p} />,
  article: (p: Props) => <article {...p} />,
  aside: (p: Props) => <aside {...p} />,
  header: (p: Props) => <header {...p} />,
  footer: (p: Props) => <footer {...p} />,
  strong: (p: Props) => <strong {...p} />,
  em: (p: Props) => <em {...p} />,
  small: (p: Props) => <small {...p} />,
  i: (p: Props) => <i {...p} />,
  ul: (p: Props) => <ul {...p} />,
  ol: (p: Props) => <ol {...p} />,
  li: (p: Props) => <li {...p} />,
  a: (p: Props) => <a {...p} />,
  button: (p: Props) => <button {...p} />,
};

const tags = {
  Box: ["div", "span", "section", "article", "aside"],
  Badge: ["span", "a", "button"],
  Inline: ["span", "div", "strong", "em", "small", "i"],
  Text: ["p", "span", "div", "small"],
  Title: ["h1", "h2", "h3", "h4", "h5", "h6", "p", "div", "span"],
  List: ["div", "ul", "ol"],
  Item: ["div", "span", "li"],
  Trigger: ["button", "a", "span", "div"],
  Header: ["header", "div"],
  Footer: ["footer", "div"],
} as const;

type Tag = keyof typeof elements;
type Group = keyof typeof tags;
type Choice<G extends Group> = (typeof tags)[G][number];
type Renderer<P> = (props: P) => JSX.Element;

/** A discriminated union keeps the literal tag's attributes, handlers and ref together. */
export type PartProps<G extends Group, D extends Choice<G>> =
  | (JSX.IntrinsicElements[D] & {
      /** Choose a suitable HTML tag or forward the prepared props to one element. */
      render?: Renderer<JSX.HTMLProps<HTMLElement>>;
    })
  | { [K in Choice<G>]: JSX.IntrinsicElements[K] & { render: K } }[Choice<G>];

function part(defaultTag: Tag, group: Group) {
  return function Part(props: Props) {
    if (!("render" in props)) return elements[defaultTag](props);
    const prepared = mergePartProps(props);
    const allowed: readonly string[] = tags[group];
    const resolve = () => {
      const render = props.render;
      if (typeof render === "function") return render as Renderer<Props>;
      return elements[
        typeof render === "string" && allowed.includes(render) ? (render as Tag) : defaultTag
      ];
    };
    // A part is constructed once. Claim it synchronously, before the next sibling
    // in a children array can consume its hydration position.
    const element = <Dynamic {...prepared} component={resolve()} />;
    return typeof element === "function" ? element() : element;
  };
}

export const BadgePart = part("span", "Badge");
export const Box = part("div", "Box");
export const Inline = part("span", "Inline");
export const TextPart = part("p", "Text");
export const Heading = part("h2", "Title");
export const Subheading = part("h3", "Title");
export const BlockTitle = part("div", "Title");
export const InlineTitle = part("span", "Title");
export const ListPart = part("div", "List");
export const ListItem = part("div", "Item");
export const TooltipTarget = part("button", "Trigger");
export const HeaderPart = part("header", "Header");
export const FooterPart = part("footer", "Footer");

/** Component spreads take their keys once. Keep the values of a computed bag live. */
export function liveProps(read: () => Props): Props {
  const values = computed(read);
  const props: Props = {};
  for (const key of Object.keys(values())) {
    Object.defineProperty(props, key, { enumerable: true, get: () => values()[key] });
  }
  return props;
}

/** Both refs receive the actual node, including when a tag changes its concrete type. */
export function mergeRefs(own: (node: HTMLElement) => void, forwarded: unknown) {
  return forwarded ? mergePartProps({ ref: own }, { ref: forwarded }).ref : own;
}
