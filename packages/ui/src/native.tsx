import { untrack } from "lumiose";
import { mergePartProps } from "./render.tsx";
import nonNativeButton from "./non-native-button.script.ts?client";

type Props = Record<string, unknown>;
type Render<T> = (props: T) => JSX.Element;

export type NativeProps<T extends "button" | "a"> = JSX.IntrinsicElements[T] &
  (T extends "button"
    ? | {
          /** Set to false when the render function returns a non-native button. Default true. */
          nativeButton?: true;
          /** Forward every prop to one native button or opt into non-native button behaviour. */
          render?: Render<JSX.IntrinsicElements["button"]>;
        }
      | { nativeButton: false; render: Render<JSX.HTMLProps<HTMLElement>> }
    : {
        /** Forward the prepared props to one native link. */
        render?: Render<JSX.IntrinsicElements["a"]>;
      });

export function NativeLink(props: Props) {
  const render = untrack(() => props.render);
  if (typeof render === "function") return (render as Render<Props>)(mergePartProps(props));
  const link = "render" in props ? mergePartProps(props) : props;
  return <a {...link} />;
}

export function NativeButton(props: Props) {
  const render = untrack(() => props.render);
  if (typeof render !== "function") {
    const button = "render" in props || "nativeButton" in props ? mergePartProps(props) : props;
    return <button {...button} />;
  }
  const prepared = mergePartProps(props);
  if (untrack(() => props.nativeButton === false)) {
    nonNativeButton();
    delete prepared.type;
    delete prepared.disabled;
    // Keep a widget's more specific role and roving tab stop. Author callbacks receive
    // these attributes on the server too, so upgrading does not change the layout.
    return (render as Render<Props>)(
      mergePartProps(prepared, {
        "data-non-native-button": "",
        get role() {
          return props.role ?? "button";
        },
        get tabindex() {
          return props.disabled ? -1 : (props.tabindex ?? 0);
        },
        get "aria-disabled"() {
          return props.disabled ? "true" : props["aria-disabled"];
        },
      }),
    );
  }
  return (render as Render<Props>)(prepared);
}
