import { renderToString } from "lumiose";
import { expect, it, vi } from "vitest";
import { Heading, mergePartProps, TooltipTarget, type PartProps } from "./render.tsx";

it("keeps live props, merges styles and classes and reserves required wiring", () => {
  let color = "red";
  const props = mergePartProps(
    { class: ["base"], style: { display: "flex" }, id: "default" },
    {
      class: { active: true },
      get style() {
        return { color };
      },
      id: "author",
      "aria-describedby": "help",
    },
    { id: "required", "aria-describedby": "tip help" },
  );
  expect(props.class).toEqual([["base"], { active: true }]);
  color = "blue";
  expect(props.style).toEqual({ display: "flex", color });
  expect(props.id).toBe("required");
  expect(props["aria-describedby"]).toBe("help tip");
  expect(mergePartProps({ style: { color } }, { style: "color: red" }).style).toBe(
    "color: blue; color: red",
  );
});

it("chains handlers and refs and preserves both attachment cleanups", () => {
  const calls: string[] = [];
  const source = (name: string) => ({
    onClick: () => calls.push(name),
    ref: () => calls.push(name),
    attach: [() => () => calls.push(name)],
  });
  const props = mergePartProps(source("part"), source("author")) as ReturnType<typeof source>;
  props.onClick();
  props.ref();
  for (const attach of props.attach) attach()();
  expect(calls).toEqual(["author", "part", "author", "part", "part", "author"]);
});

it("forwards lazy children once and excludes content props and render controls", async () => {
  const child = vi.fn(() => "Title");
  const props = {
    innerHTML: "bad",
    textContent: "bad",
    srcdoc: "bad",
    component: "script",
    get children() {
      return child();
    },
  };
  const html = await renderToString(() => (
    <Heading
      {...props}
      render={(p: JSX.HTMLProps<HTMLElement>) => {
        expect(p.children).toBe("Title");
        expect(Object.keys(p)).toEqual(["children"]);
        return <h4 {...p} />;
      }}
    />
  ));
  expect(html).toBe("<h4>Title</h4>");
  expect(child).toHaveBeenCalledTimes(1);
  expect(await renderToString(() => <Heading {...props} render="script" />)).toBe("<h2>Title</h2>");
  expect(await renderToString(() => <Heading render="h3">Title</Heading>)).toBe("<h3>Title</h3>");
  expect(await renderToString(() => <Heading>Title</Heading>)).toBe("<h2>Title</h2>");
});

function TypedLink(props: PartProps<"Trigger", "button">) {
  return <TooltipTarget {...props} />;
}
function Types() {
  return (
    <>
      <TypedLink render="a" href="/" on:click={(e) => e.currentTarget.href} />
      <TypedLink render={(p) => <a {...p} href="/" />} />
      {/* @ts-expect-error a JSX value cannot be cloned */}
      <TypedLink render={<a />} />
      {/* @ts-expect-error invalid trigger */}
      <TypedLink render="script" />
      {/* @ts-expect-error only anchors have href */}
      <TypedLink render="div" href="/" />
    </>
  );
}
it("types the chosen tag", () => expect(Types).toBeTypeOf("function"));
