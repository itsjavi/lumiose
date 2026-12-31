import { expect, it } from "vitest";
import {
  Dialog,
  Drawer,
  Popover,
  Tooltip,
  PreviewCard,
  Menu,
  ContextMenu,
  NavigationMenu,
  Tabs,
  Accordion,
  Collapsible,
  Combobox,
  Autocomplete,
  Slider,
  Progress,
  Meter,
  Field,
  Command,
  InlineAutocomplete,
} from "./index.ts";

// The type checker verifies these examples without rendering the parts.
export function Typed() {
  return (
    <>
      {/* @ts-expect-error: Dialog.Popup keeps its generated id */}
      <Dialog.Popup id="custom" />
      {/* @ts-expect-error: Drawer.Popup keeps its generated id */}
      <Drawer.Popup id="custom" />
      {/* @ts-expect-error: Popover.Popup keeps its generated id */}
      <Popover.Popup id="custom" />
      {/* @ts-expect-error: Tooltip.Popup keeps its generated id */}
      <Tooltip.Popup id="custom" />
      {/* @ts-expect-error: PreviewCard.Popup keeps its generated id */}
      <PreviewCard.Popup id="custom" />
      {/* @ts-expect-error: Menu.Popup keeps its generated id */}
      <Menu.Popup id="custom" />
      {/* @ts-expect-error: ContextMenu.Popup keeps its generated id */}
      <ContextMenu.Popup id="custom" />
      {/* @ts-expect-error: NavigationMenu.Content keeps its generated id */}
      <NavigationMenu.Content id="custom" />
      {/* @ts-expect-error: Tabs.Panel keeps its generated id */}
      <Tabs.Panel value="one" id="custom" />
      {/* @ts-expect-error: Accordion.Panel keeps its generated id */}
      <Accordion.Panel id="custom" />
      {/* @ts-expect-error: Collapsible.Panel keeps its generated id */}
      <Collapsible.Panel id="custom" />
      {/* @ts-expect-error: Combobox.Root keeps its generated id */}
      <Combobox.Root id="custom" />
      {/* @ts-expect-error: Combobox.Input keeps its generated id */}
      <Combobox.Input id="custom" />
      {/* @ts-expect-error: Combobox.Popup keeps its generated id */}
      <Combobox.Popup id="custom" />
      {/* @ts-expect-error: Combobox.List keeps its generated id */}
      <Combobox.List id="custom" />
      {/* @ts-expect-error: Combobox.GroupLabel keeps its generated id */}
      <Combobox.GroupLabel id="custom" />
      {/* @ts-expect-error: Combobox.Empty keeps its generated id */}
      <Combobox.Empty id="custom" />
      {/* @ts-expect-error: Combobox.Chips keeps its generated id */}
      <Combobox.Chips id="custom" />
      {/* @ts-expect-error: Autocomplete.Root keeps its generated id */}
      <Autocomplete.Root id="custom" />
      {/* @ts-expect-error: Autocomplete.Input keeps its generated id */}
      <Autocomplete.Input id="custom" />
      {/* @ts-expect-error: Autocomplete.Popup keeps its generated id */}
      <Autocomplete.Popup id="custom" />
      {/* @ts-expect-error: Autocomplete.List keeps its generated id */}
      <Autocomplete.List id="custom" />
      {/* @ts-expect-error: Autocomplete.GroupLabel keeps its generated id */}
      <Autocomplete.GroupLabel id="custom" />
      {/* @ts-expect-error: Autocomplete.Empty keeps its generated id */}
      <Autocomplete.Empty id="custom" />
      {/* @ts-expect-error: Slider.Thumb keeps its generated id */}
      <Slider.Thumb id="custom" />
      {/* @ts-expect-error: Progress.Track keeps its generated id */}
      <Progress.Track id="custom" />
      {/* @ts-expect-error: Meter.Track keeps its generated id */}
      <Meter.Track id="custom" />
      {/* @ts-expect-error: Field.Root keeps its generated id */}
      <Field.Root id="custom" />
      {/* @ts-expect-error: Field.Label keeps its generated id */}
      <Field.Label id="custom" />
      {/* @ts-expect-error: Field.Description keeps its generated id */}
      <Field.Description id="custom" />
      {/* @ts-expect-error: Field.Error keeps its generated id */}
      <Field.Error id="custom" />
      {/* @ts-expect-error: Command.Root keeps its generated id */}
      <Command.Root id="custom" />
      {/* @ts-expect-error: Command.Popup keeps its generated id */}
      <Command.Popup id="custom" />
      {/* @ts-expect-error: Command.List keeps its generated id */}
      <Command.List id="custom" />
      {/* @ts-expect-error: Command.Empty keeps its generated id */}
      <Command.Empty id="custom" />
      {/* @ts-expect-error: InlineAutocomplete.Root keeps its generated id */}
      <InlineAutocomplete.Root id="custom" />
      {/* @ts-expect-error: InlineAutocomplete.Popup keeps its generated id */}
      <InlineAutocomplete.Popup id="custom" />
      {/* @ts-expect-error: InlineAutocomplete.GroupLabel keeps its generated id */}
      <InlineAutocomplete.GroupLabel id="custom" />
      {/* @ts-expect-error: InlineAutocomplete.Empty keeps its generated id */}
      <InlineAutocomplete.Empty id="custom" />
      <Dialog.Title id="title" />
      <Drawer.Description id="details" />
      <Popover.Title id="heading" />
      <Accordion.Trigger id="section" />
      <Collapsible.Trigger id="more" />
      <Tabs.Tab value="one" id="first" />
      <Menu.GroupLabel id="sort" />
      <NavigationMenu.Trigger id="learn" />
      <Tooltip.Trigger id="help" />
      <Combobox.Label id="fruit" />
      <Combobox.Item value="pear" id="pear" />
      <Command.Input id="search" />
      <InlineAutocomplete.List id="suggestions" />
      <Field.Control id="email" />
      <Slider.Root id="volume" />
      <Slider.Label id="level" />
      <Progress.Label id="upload" />
      <Meter.Label id="storage" />
    </>
  );
}

// Parts that drop props (`id`, `type`, …) keep the element's typed `on:` handlers: `Omit` would
// fold them into the `on:${string}` signature and lose `event.currentTarget`'s type.
export function TypedHandlers() {
  return (
    <>
      <Dialog.Popup on:close={(event) => event.currentTarget.returnValue} />
      <Combobox.Input on:input={(event) => event.currentTarget.value} />
      <Tabs.Panel value="a" on:focus={(event) => event.currentTarget.tabIndex} />
      <Field.Label on:click={(event) => event.currentTarget.htmlFor} />
    </>
  );
}

it("checks which parts accept an id", () => {
  expect(typeof Typed).toBe("function");
  expect(typeof TypedHandlers).toBe("function");
});
