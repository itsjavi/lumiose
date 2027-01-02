// The copy-in themed components of themed/ (TASK-663, decision-106) on the server: each theme class
// lands on the part the theme styles, before the author's class; `variant` renders `data-variant`,
// and nothing when it is omitted; Card renders its parts' elements, its header and footer without
// landmarks. themed.types.test.tsx checks the types.
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Accordion } from "../themed/accordion.tsx";
import { Alert } from "../themed/alert.tsx";
import { AngleSlider } from "../themed/angle-slider.tsx";
import { Autocomplete } from "../themed/autocomplete.tsx";
import { Avatar } from "../themed/avatar.tsx";
import { Breadcrumb } from "../themed/breadcrumb.tsx";
import { Checkbox } from "../themed/checkbox.tsx";
import { CheckboxGroup } from "../themed/checkbox-group.tsx";
import { Clipboard } from "../themed/clipboard.tsx";
import { Collapsible } from "../themed/collapsible.tsx";
import { ColorField } from "../themed/color-field.tsx";
import { Combobox } from "../themed/combobox.tsx";
import { Command } from "../themed/command.tsx";
import { ContextMenu } from "../themed/context-menu.tsx";
import { DateField } from "../themed/date-field.tsx";
import { Dialog } from "../themed/dialog.tsx";
import { Drawer } from "../themed/drawer.tsx";
import { Editable } from "../themed/editable.tsx";
import { Field } from "../themed/field.tsx";
import { Fieldset } from "../themed/fieldset.tsx";
import { FileUpload } from "../themed/file-upload.tsx";
import { InlineAutocomplete } from "../themed/inline-autocomplete.tsx";
import { Input } from "../themed/input.tsx";
import { InputGroup } from "../themed/input-group.tsx";
import { Marquee } from "../themed/marquee.tsx";
import { Menu } from "../themed/menu.tsx";
import { Menubar } from "../themed/menubar.tsx";
import { Meter } from "../themed/meter.tsx";
import { NavigationMenu } from "../themed/navigation-menu.tsx";
import { NumberField } from "../themed/number-field.tsx";
import { OTPField } from "../themed/otp-field.tsx";
import { Pagination } from "../themed/pagination.tsx";
import { PasswordField } from "../themed/password-field.tsx";
import { Popover } from "../themed/popover.tsx";
import { PreviewCard } from "../themed/preview-card.tsx";
import { Progress } from "../themed/progress.tsx";
import { Radio, RadioGroup } from "../themed/radio-group.tsx";
import { ScrollArea } from "../themed/scroll-area.tsx";
import { Select } from "../themed/select.tsx";
import { Separator } from "../themed/separator.tsx";
import { Slider } from "../themed/slider.tsx";
import { Spinner } from "../themed/spinner.tsx";
import { Splitter } from "../themed/splitter.tsx";
import { Steps } from "../themed/steps.tsx";
import { Switch } from "../themed/switch.tsx";
import { Tabs } from "../themed/tabs.tsx";
import { Textarea } from "../themed/textarea.tsx";
import { Toast } from "../themed/toast.tsx";
import { Toggle } from "../themed/toggle.tsx";
import { ToggleGroup } from "../themed/toggle-group.tsx";
import { Toolbar } from "../themed/toolbar.tsx";
import { Tooltip } from "../themed/tooltip.tsx";
import { Badge } from "../themed/badge.tsx";
import { Button } from "../themed/button.tsx";
import { ButtonGroup } from "../themed/button-group.tsx";
import { Table } from "../themed/table.tsx";
import { KbdGroup, Kbd } from "../themed/kbd.tsx";
import { Skeleton } from "../themed/skeleton.tsx";
import { Card } from "../themed/card.tsx";
import { attrs } from "./test/html.ts";

describe("themed Button", () => {
  it("is a lu-button with the author's class after the theme's, and data-variant from variant", async () => {
    const html = await renderToString(() => (
      <>
        <Button>Cancel</Button>
        <Button variant="primary" class="wide" type="submit">
          Save
        </Button>
        <Button variant="secondary">Save draft</Button>
        <Button variant="destructive" class={["a", { b: true }]} disabled>
          Delete
        </Button>
      </>
    ));
    const [plain, primary, secondary, destructive] = [...html.matchAll(/<button\b[^>]*>/g)].map(
      (match) => attrs(match[0], "button"),
    );
    expect(plain).toEqual({ type: "button", class: "lu-button" });
    expect(primary).toEqual({ type: "submit", class: "lu-button wide", "data-variant": "primary" });
    expect(secondary).toEqual({ type: "button", class: "lu-button", "data-variant": "secondary" });
    expect(destructive).toEqual({
      type: "button",
      class: "lu-button a b",
      "data-variant": "destructive",
      disabled: "",
    });
    expect(html).toContain(">Save</button>");
  });

  it("keeps the primitive's behaviour: focusableWhenDisabled", async () => {
    const html = await renderToString(() => (
      <Button variant="primary" disabled focusableWhenDisabled>
        Saving…
      </Button>
    ));
    expect(attrs(html, "button")).toMatchObject({
      class: "lu-button",
      "aria-disabled": "true",
      "data-variant": "primary",
    });
  });
});

describe("themed Badge", () => {
  it("is a span.lu-badge with data-variant from variant", async () => {
    const html = await renderToString(() => (
      <>
        <Badge>New</Badge>
        <Badge variant="outline" class="tag" title="Draft">
          Draft
        </Badge>
      </>
    ));
    expect(html).toContain('<span class="lu-badge">New</span>');
    expect(attrs(html, "span", (a) => a["title"] === "Draft")).toEqual({
      class: "lu-badge tag",
      title: "Draft",
      "data-variant": "outline",
    });
  });
});

describe("themed Card", () => {
  it("renders the elements the theme styles, with lu-card on the root only", async () => {
    const html = await renderToString(() => (
      <Card.Root class="wide" id="prod">
        <Card.Header>
          <Card.Title>Production</Card.Title>
          <Card.Description>Deployed 2 minutes ago</Card.Description>
        </Card.Header>
        <Card.Content>All health checks are passing.</Card.Content>
        <Card.Footer>
          <Button variant="primary">Promote</Button>
        </Card.Footer>
      </Card.Root>
    ));
    expect(html).toBe(
      '<div id="prod" class="lu-card wide">' +
        '<header role="none" data-header=""><h3 data-title="">Production</h3><p data-description="">Deployed 2 minutes ago</p></header>' +
        "<div>All health checks are passing.</div>" +
        '<footer role="none" data-footer=""><button type="button" class="lu-button" data-variant="primary">Promote</button></footer>' +
        "</div>",
    );
  });

  it("lets the author give the header or footer another role", async () => {
    const html = await renderToString(() => <Card.Footer role="group">Actions</Card.Footer>);
    expect(html).toBe('<footer role="group" data-footer="">Actions</footer>');
  });
});

describe("themed primitives", () => {
  it.each([
    ["Accordion.Root", "lu-accordion", "lu-accordion", () => <Accordion.Root class="custom" />],
    ["Alert.Root", "div", "lu-alert", () => <Alert.Root class="custom" />],
    [
      "AngleSlider.Root",
      "lu-angle-slider",
      "lu-angle-slider",
      () => <AngleSlider.Root class="custom" />,
    ],
    ["Autocomplete.Root", "lu-combobox", "lu-combobox", () => <Autocomplete.Root class="custom" />],
    ["Avatar.Root", "lu-avatar", "lu-avatar", () => <Avatar.Root class="custom" />],
    ["Breadcrumb.Root", "nav", "lu-breadcrumb", () => <Breadcrumb.Root class="custom" />],
    ["Checkbox.Root", "input", "lu-checkbox", () => <Checkbox.Root class="custom" />],
    ["CheckboxGroup", "fieldset", "lu-fieldset", () => <CheckboxGroup class="custom" />],
    ["Clipboard.Root", "lu-clipboard", "lu-clipboard", () => <Clipboard.Root class="custom" />],
    ["Collapsible.Root", "details", "lu-collapsible", () => <Collapsible.Root class="custom" />],
    [
      "ColorField.Root",
      "lu-color-field",
      "lu-color-field",
      () => <ColorField.Root class="custom" />,
    ],
    ["Combobox.Root", "lu-combobox", "lu-combobox", () => <Combobox.Root class="custom" />],
    ["Command.Root", "lu-command", "lu-command", () => <Command.Root class="custom" />],
    [
      "ContextMenu.Popup",
      "div",
      "lu-menu",
      () => (
        <ContextMenu.Root>
          <ContextMenu.Popup class="custom" />
        </ContextMenu.Root>
      ),
    ],
    ["DateField.Root", "lu-date-field", "lu-date-field", () => <DateField.Root class="custom" />],
    [
      "Dialog.Popup",
      "dialog",
      "lu-dialog",
      () => (
        <Dialog.Root>
          <Dialog.Popup class="custom" />
        </Dialog.Root>
      ),
    ],
    [
      "Drawer.Popup",
      "dialog",
      "lu-drawer",
      () => (
        <Drawer.Root>
          <Drawer.Popup class="custom" />
        </Drawer.Root>
      ),
    ],
    ["Editable.Root", "lu-editable", "lu-editable", () => <Editable.Root class="custom" />],
    ["Field.Root", "lu-field", "lu-field", () => <Field.Root class="custom" />],
    ["Fieldset.Root", "fieldset", "lu-fieldset", () => <Fieldset.Root class="custom" />],
    [
      "FileUpload.Root",
      "lu-file-upload",
      "lu-file-upload",
      () => <FileUpload.Root class="custom" />,
    ],
    [
      "InlineAutocomplete.Root",
      "lu-inline-autocomplete",
      "lu-inline-autocomplete",
      () => <InlineAutocomplete.Root class="custom" />,
    ],
    ["Input", "input", "lu-input", () => <Input class="custom" />],
    [
      "InputGroup.Root",
      "lu-input-group",
      "lu-input-group",
      () => <InputGroup.Root class="custom" />,
    ],
    ["Marquee.Root", "lu-marquee", "lu-marquee", () => <Marquee.Root class="custom" />],
    [
      "Menu.Popup",
      "div",
      "lu-menu",
      () => (
        <Menu.Root>
          <Menu.Popup class="custom" />
        </Menu.Root>
      ),
    ],
    ["Menubar", "lu-menubar", "lu-menubar", () => <Menubar class="custom" />],
    ["Meter.Root", "div", "lu-meter", () => <Meter.Root class="custom" value={20} />],
    [
      "NavigationMenu.Root",
      "nav",
      "lu-navigation-menu",
      () => <NavigationMenu.Root class="custom" />,
    ],
    [
      "NumberField.Root",
      "lu-number-field",
      "lu-number-field",
      () => <NumberField.Root class="custom" />,
    ],
    [
      "OTPField.Root",
      "lu-otp-field",
      "lu-otp-field",
      () => <OTPField.Root class="custom" length={4} />,
    ],
    ["Pagination.Root", "nav", "lu-pagination", () => <Pagination.Root class="custom" />],
    [
      "PasswordField.Root",
      "lu-password-field",
      "lu-password-field",
      () => <PasswordField.Root class="custom" />,
    ],
    [
      "Popover.Popup",
      "div",
      "lu-popover",
      () => (
        <Popover.Root>
          <Popover.Popup class="custom" />
        </Popover.Root>
      ),
    ],
    [
      "PreviewCard.Popup",
      "div",
      "lu-preview-card",
      () => (
        <PreviewCard.Root>
          <PreviewCard.Popup class="custom" />
        </PreviewCard.Root>
      ),
    ],
    ["Progress.Root", "div", "lu-progress", () => <Progress.Root class="custom" value={20} />],
    ["RadioGroup", "fieldset", "lu-fieldset", () => <RadioGroup class="custom" />],
    [
      "ScrollArea.Root",
      "lu-scroll-area",
      "lu-scroll-area",
      () => <ScrollArea.Root class="custom" />,
    ],
    ["Select.Root", "select", "lu-select", () => <Select.Root class="custom" />],
    ["Separator", "hr", "lu-separator", () => <Separator class="custom" />],
    ["Slider.Root", "lu-slider", "lu-slider", () => <Slider.Root class="custom" />],
    ["Spinner", "span", "lu-spinner", () => <Spinner class="custom" />],
    ["Splitter.Root", "lu-splitter", "lu-splitter", () => <Splitter.Root class="custom" />],
    ["Steps.Root", "lu-steps", "lu-steps", () => <Steps.Root class="custom" />],
    ["Switch.Root", "input", "lu-switch", () => <Switch.Root class="custom" />],
    ["Tabs.Root", "lu-tabs", "lu-tabs", () => <Tabs.Root class="custom" />],
    ["Textarea", "textarea", "lu-textarea", () => <Textarea class="custom" />],
    [
      "Toast.Root",
      "div",
      "lu-toast",
      () => <Toast.Root class="custom" toast={{ type: "error" }} />,
    ],
    ["Toggle", "button", "lu-toggle", () => <Toggle class="custom" />],
    ["ToggleGroup", "lu-toggle-group", "lu-toggle-group", () => <ToggleGroup class="custom" />],
    ["Toolbar.Root", "lu-toolbar", "lu-toolbar", () => <Toolbar.Root class="custom" />],
    [
      "Tooltip.Popup",
      "span",
      "lu-tooltip",
      () => (
        <Tooltip.Root>
          <Tooltip.Popup class="custom" />
        </Tooltip.Root>
      ),
    ],
    [
      "Radio.Root",
      "input",
      "lu-radio",
      () => (
        <RadioGroup>
          <Radio.Root value="a" class="custom" />
        </RadioGroup>
      ),
    ],
    [
      "Field.Control",
      "input",
      "lu-input",
      () => (
        <Field.Root>
          <Field.Control class="custom" />
        </Field.Root>
      ),
    ],
    [
      "Toolbar.Input",
      "input",
      "lu-input",
      () => (
        <Toolbar.Root>
          <Toolbar.Input class="custom" />
        </Toolbar.Root>
      ),
    ],
    [
      "InlineAutocomplete.Input",
      "input",
      "lu-input",
      () => (
        <InlineAutocomplete.Root>
          <InlineAutocomplete.Input class="custom" />
        </InlineAutocomplete.Root>
      ),
    ],
    [
      "InlineAutocomplete.Textarea",
      "textarea",
      "lu-textarea",
      () => (
        <InlineAutocomplete.Root>
          <InlineAutocomplete.Textarea class="custom" />
        </InlineAutocomplete.Root>
      ),
    ],
    [
      "Toast.Viewport",
      "lu-toast-viewport",
      "lu-toast-viewport",
      () => <Toast.Viewport class="custom" />,
    ],
  ] as const)(
    "%s puts the theme class before the author's on <%s>",
    async (_, tag, theme, render) => {
      const html = await renderToString(render);
      const part = attrs(html, tag, (a) => a["class"] === theme + " custom");
      expect(part).not.toHaveProperty("data-variant");
      expect(part).not.toHaveProperty("data-size");
    },
  );
  it.each([
    [
      "Dialog.Trigger",
      () => (
        <Dialog.Root>
          <Dialog.Trigger variant="primary" class="custom">
            Open
          </Dialog.Trigger>
        </Dialog.Root>
      ),
    ],
    [
      "Dialog.Close",
      () => (
        <Dialog.Root>
          <Dialog.Popup>
            <Dialog.Close variant="primary" class="custom">
              Open
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Root>
      ),
    ],
    [
      "Popover.Trigger",
      () => (
        <Popover.Root>
          <Popover.Trigger variant="primary" class="custom">
            Open
          </Popover.Trigger>
        </Popover.Root>
      ),
    ],
    [
      "Popover.Close",
      () => (
        <Popover.Root>
          <Popover.Popup>
            <Popover.Close variant="primary" class="custom">
              Open
            </Popover.Close>
          </Popover.Popup>
        </Popover.Root>
      ),
    ],
    [
      "Drawer.Trigger",
      () => (
        <Drawer.Root>
          <Drawer.Trigger variant="primary" class="custom">
            Open
          </Drawer.Trigger>
        </Drawer.Root>
      ),
    ],
    [
      "Drawer.Close",
      () => (
        <Drawer.Root>
          <Drawer.Popup>
            <Drawer.Close variant="primary" class="custom">
              Open
            </Drawer.Close>
          </Drawer.Popup>
        </Drawer.Root>
      ),
    ],
    [
      "Tooltip.Trigger",
      () => (
        <Tooltip.Root>
          <Tooltip.Trigger variant="primary" class="custom">
            Open
          </Tooltip.Trigger>
        </Tooltip.Root>
      ),
    ],
    [
      "Menu.Trigger",
      () => (
        <Menu.Root>
          <Menu.Trigger variant="primary" class="custom">
            Open
          </Menu.Trigger>
        </Menu.Root>
      ),
    ],
    [
      "Command.Trigger",
      () => (
        <Command.Root>
          <Command.Trigger variant="primary" class="custom">
            Open
          </Command.Trigger>
        </Command.Root>
      ),
    ],
    [
      "Toolbar.Button",
      () => (
        <Toolbar.Root>
          <Toolbar.Button variant="primary" class="custom">
            Open
          </Toolbar.Button>
        </Toolbar.Root>
      ),
    ],
    [
      "Toast.Action",
      () => (
        <Toast.Root toast={{}}>
          <Toast.Action variant="primary" class="custom">
            Open
          </Toast.Action>
        </Toast.Root>
      ),
    ],
    [
      "FileUpload.Trigger",
      () => (
        <FileUpload.Root>
          <FileUpload.Trigger variant="primary" class="custom">
            Open
          </FileUpload.Trigger>
        </FileUpload.Root>
      ),
    ],
    [
      "FileUpload.Clear",
      () => (
        <FileUpload.Root>
          <FileUpload.Clear variant="primary" class="custom">
            Open
          </FileUpload.Clear>
        </FileUpload.Root>
      ),
    ],
  ] as const)("%s renders a themed button", async (_, render) => {
    const html = await renderToString(render);
    expect(attrs(html, "button", (a) => a["class"] === "lu-button custom")).toMatchObject({
      "data-variant": "primary",
    });
    expect(html).not.toContain(" variant=");
  });
  it("leaves a menubar's trigger to the bar", async () => {
    const html = await renderToString(() => (
      <Menubar>
        <Menu.Root>
          <Menu.Trigger class="custom">File</Menu.Trigger>
        </Menu.Root>
      </Menubar>
    ));
    expect(attrs(html, "button")).toMatchObject({ role: "menuitem", class: "custom" });
  });
  it("maps typed looks to the theme's attributes and circular progress class", async () => {
    const html = await renderToString(() => (
      <>
        <Alert.Root variant="warning" />
        <AngleSlider.Root variant="dial" />
        <Spinner size="lg" />
        <Progress.Root variant="circle" value={50} class="custom" />
        <Toast.Root toast={{ type: "error" }} />
      </>
    ));
    expect(attrs(html, "div")).toMatchObject({ class: "lu-alert", "data-variant": "warning" });
    expect(attrs(html, "lu-angle-slider")).toMatchObject({
      class: "lu-angle-slider",
      "data-variant": "dial",
    });
    expect(attrs(html, "span")).toMatchObject({ class: "lu-spinner", "data-size": "lg" });
    expect(html).toContain('class="lu-progress-circle custom"');
    expect(attrs(html, "div", (a) => a["class"] === "lu-toast")).toMatchObject({
      "data-type": "error",
    });
    expect(html).not.toMatch(/ (?:size|variant)=/);
  });
});

it("forwards custom elements through the themed copies without losing wiring or classes", async () => {
  const html = await renderToString(() => (
    <>
      <Tooltip.Root>
        <Tooltip.Trigger render="a" class="guide" href="/guide">
          Guide
        </Tooltip.Trigger>
        <Tooltip.Popup>Help</Tooltip.Popup>
      </Tooltip.Root>
      <Dialog.Root>
        <Dialog.Trigger
          variant="primary"
          class="open"
          nativeButton={false}
          render={(p) => <div {...p} />}
        >
          Open
        </Dialog.Trigger>
        <Dialog.Popup>
          <Dialog.Title render="h4">Options</Dialog.Title>
        </Dialog.Popup>
      </Dialog.Root>
      <Button render={(p) => <button {...p} class={[p.class, "action"]} />} variant="secondary">
        Apply
      </Button>
    </>
  ));
  expect(attrs(html, "a")).toMatchObject({
    class: "guide",
    href: "/guide",
    "aria-describedby": attrs(html, "span").id,
  });
  expect(attrs(html, "div")).toMatchObject({
    class: "lu-button open",
    "data-variant": "primary",
    role: "button",
    commandfor: attrs(html, "dialog").id,
  });
  expect(attrs(html, "dialog")["aria-labelledby"]).toBe(attrs(html, "h4").id);
  expect(attrs(html, "button")).toMatchObject({
    class: "lu-button action",
    "data-variant": "secondary",
  });
});

it("keeps copy-in patterns named and preserves the native table and key", async () => {
  const html = await renderToString(() => (
    <>
      <Card.Root render="article">
        <Card.Header render="div">
          <Card.Title render="h2">Release</Card.Title>
          <Card.Description render="small">Ready</Card.Description>
        </Card.Header>
        <Card.Content render="section">
          <Badge render="a" href="/release" variant="outline">
            Changes
          </Badge>
          <KbdGroup render="strong">
            <Kbd>Tab</Kbd>
          </KbdGroup>
        </Card.Content>
        <Card.Footer render="div">
          <ButtonGroup render="section" aria-label="Actions" />
        </Card.Footer>
      </Card.Root>
      <Skeleton.Root render="section">
        <Skeleton.Item render="span" />
      </Skeleton.Root>
      <Table.Root render={(p) => <section {...p} />} aria-label="Results">
        <caption>Results</caption>
      </Table.Root>
    </>
  ));
  expect(attrs(html, "article").class).toBe("lu-card");
  expect(attrs(html, "h2")).toHaveProperty("data-title");
  expect(attrs(html, "small")).toHaveProperty("data-description");
  expect(attrs(html, "a")).toMatchObject({
    class: "lu-badge",
    href: "/release",
    "data-variant": "outline",
  });
  expect(attrs(html, "strong").class).toBe("lu-kbd-group");
  expect(html).toContain('<kbd class="lu-kbd">Tab</kbd>');
  expect(attrs(html, "section", (a) => a.role === "group")["aria-label"]).toBe("Actions");
  expect(attrs(html, "section", (a) => a.role === "status")["aria-busy"]).toBe("true");
  expect(attrs(html, "span").class).toBe("lu-skeleton");
  expect(attrs(html, "section", (a) => a.role === "region").tabindex).toBe("0");
  expect(html).toContain("<table><caption>Results</caption></table>");
});
