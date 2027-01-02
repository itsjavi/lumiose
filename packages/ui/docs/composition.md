# Composition

> Change a part’s element with `render` or give one action a tooltip without nesting interactive elements.

## Choose a tag

Choose a heading level that fits the page. A different heading keeps the title’s
id and its connection to the dialog.

```tsx
<Dialog.Title render="h3">Delivery address</Dialog.Title>
```

The part’s API table lists where you can use `render`. TypeScript suggests suitable
tags and checks their attributes, event targets and refs. For example, a
[tooltip trigger](tooltip.md#describe-a-link) can be a link with an `href`.
A list can use `ul` or `ol` with `li` items. Choose valid HTML for the children.
Omit `render` to get the element in the Anatomy table.

Native controls, dialog surfaces, disclosure summaries and custom elements that
a script upgrades keep their tags. Context providers have no element to change.

## Forward props to one element

A function receives the prepared props, including children. Spread them onto
one element or a component that forwards them. Pass the function itself.
An already rendered JSX value such as `render={<h3 />}` is a type error.

```tsx
<Dialog.Trigger render={(props) => <MyButton {...props} />}>
  Edit address
</Dialog.Trigger>
```

Button and link parts accept only the function form. Return a native button for
a button part and an anchor for a link part. This keeps disabled handling, form
submission and invoker commands working in the browser. See the
[router link example](preview-card.md#use-a-router-link).

If the result must be a non-native button, set `nativeButton={false}` on the
button part. It gets a button role and a tab stop unless the widget supplies
more specific semantics. A disabled button gets `aria-disabled`. JavaScript
handles clicks, Enter on keydown and Space on keyup. Use a real button for a
form action or a dialog that must open without JavaScript.

## Share a trigger

Give a single action a description. Put the action inside the tooltip’s
`render` function so the two parts share one focus stop and one accessible name.

```tsx check
import { Menu } from "#/components/ui/menu.tsx";
import { Tooltip } from "#/components/ui/tooltip.tsx";

export function FileCommands() {
  return (
    <Menu.Root>
      <Tooltip.Root>
        <Tooltip.Trigger render={(props) => <Menu.Trigger {...props} />}>
          File
        </Tooltip.Trigger>
        <Tooltip.Popup>Show file actions</Tooltip.Popup>
      </Tooltip.Root>
      <Menu.Popup>
        <Menu.Item>Print</Menu.Item>
        <Menu.Item>Download</Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  );
}
```

A dialog trigger, popover trigger or toggle can also share its element with a
tooltip. The action keeps its button type, so opening the menu inside a form
doesn’t submit it. Keep one action per trigger. To open a dialog from a menu,
put the action on a menu item.

## Keep the wiring

The part applies defaults, your props and then the attributes it needs to work.
A supported custom id also updates the attributes that refer to it.

- Forward classes, styles, ARIA and data attributes. To add a class, use
  `class={[props.class, "wide"]}`. Keep placement styles and anchor names intact.
- Keep the supplied children. Writing new children replaces those from a spread.
- A native handler you pass to the part runs before its own handler. Writing
  the same handler key after a spread in your callback replaces the supplied one.
- Forward refs and attachments so the part and its caller reach the same node
  and attachment cleanups run. The part removes content overrides such as
  `innerHTML` and `srcdoc` from the props it prepares.

## Server pages and islands

On a server page the callback runs on the server. An upgrade script works with
the HTML it receives. It cannot run your callback again to create private
elements such as automatically generated file rows.

A tag name can cross an island boundary. Functions cannot be serialized as
island props. Define the callback inside the island or render the complete
component on the server and pass its output as children.

The callback receives only props. Style live state with selectors such as
`[aria-expanded="true"]`, `[data-highlighted]` and `:popover-open`. Inside
an island, use signals, bindings or change handlers to drive other UI.
