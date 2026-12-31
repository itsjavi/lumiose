import { renderToString } from "lumiose/server";
import { describe, expect, it } from "vitest";
import { Combobox } from "../combobox/combobox.tsx";
import { VirtualGrid } from "../virtualizer/virtual.tsx";
import { Command } from "./command.tsx";

describe("Command (SSR)", () => {
  it("renders inline mode with ARIA wiring, groups, keywords, shortcuts, and empty state", async () => {
    const html = await renderToString(() => (
      <Command.Root class="lu-command" defaultValue="fi">
        <Command.Input placeholder="Filter…" aria-label="Filter commands" />
        <Command.List aria-label="Commands">
          <Command.Group>
            <Command.GroupLabel>Files</Command.GroupLabel>
            <Command.Item value="new" keywords={["create", "blank"]}>
              New file
              <Command.Shortcut>⌘N</Command.Shortcut>
            </Command.Item>
            <Command.LinkItem href="/settings" keywords={["prefs"]}>
              Settings
            </Command.LinkItem>
            <Command.Item value="delete" disabled>
              Delete
            </Command.Item>
          </Command.Group>
          <Command.Separator />
          <Command.Status>3 items</Command.Status>
        </Command.List>
        <Command.Empty>No results.</Command.Empty>
      </Command.Root>
    ));

    expect(html).toContain("<lu-command");
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-autocomplete="list"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('aria-haspopup="listbox"');
    expect(html).toContain('value="fi"');
    expect(html).toContain('role="listbox"');
    expect(html).toContain('role="group"');
    expect(html).toContain("aria-labelledby=");
    expect(html).toContain('role="presentation"');
    expect(html).toContain('data-keywords="create\nblank"');
    expect(html).toContain('data-shortcut=""');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('role="option"');
    expect(html).toContain('href="/settings"');
    expect(html).not.toContain("tabindex");
    expect(html).toContain('data-value="/settings"');
    expect(html).toContain('aria-disabled="true"');
    expect(html).toContain('data-separator=""');
    expect(html).toMatch(/<div[^>]*id="[^"]*-empty"[^>]*role="status"[^>]*hidden/);
  });

  it.each([true, false])(
    "omits disabled destinations (root disabled: %s)",
    async (rootDisabled) => {
      const html = await renderToString(() => (
        <Command.Root disabled={rootDisabled}>
          <Command.List>
            <Command.LinkItem href="#no" value="custom" disabled={!rootDisabled}>
              Unavailable
            </Command.LinkItem>
          </Command.List>
        </Command.Root>
      ));
      expect(html).not.toContain("href=");
      expect(html).toContain('aria-disabled="true"');
      expect(html).toContain('data-value="custom"');
    },
  );

  it("renders popover-triggered mode with progressive popovertarget and anchor wiring", async () => {
    const html = await renderToString(() => (
      <Command.Root class="lu-command">
        <Command.Trigger class="lu-button">Actions</Command.Trigger>
        <Command.Popup side="bottom" align="end" sideOffset={8}>
          <Command.Input aria-label="Search actions" />
          <Command.List aria-label="Actions">
            <Command.Item value="copy">Copy</Command.Item>
          </Command.List>
        </Command.Popup>
      </Command.Root>
    ));

    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain("popovertarget=");
    expect(html).toContain("anchor-name:");
    expect(html).toContain('popover="auto"');
    expect(html).toContain('role="dialog"');
    expect(html).toContain('data-side="bottom"');
    expect(html).toContain('data-align="end"');
    expect(html).toContain("--lu-side-offset:8px");
    expect(html).toContain("aria-labelledby=");
  });

  it("honors a caller id on Trigger for Popup aria-labelledby and leaves aria-label intact", async () => {
    const html = await renderToString(() => (
      <Command.Root>
        <Command.Trigger id="cmd-btn">Open</Command.Trigger>
        <Command.Popup>
          <Command.Input aria-label="Search" />
          <Command.List>
            <Command.Item value="a">A</Command.Item>
          </Command.List>
        </Command.Popup>
      </Command.Root>
    ));
    expect(html).toContain('id="cmd-btn"');
    expect(html).toContain('aria-labelledby="cmd-btn"');

    const labelled = await renderToString(() => (
      <Command.Root>
        <Command.Trigger>Open</Command.Trigger>
        <Command.Popup aria-label="Quick actions">
          <Command.Input aria-label="Search" />
          <Command.List>
            <Command.Item value="a">A</Command.Item>
          </Command.List>
        </Command.Popup>
      </Command.Root>
    ));
    expect(labelled).toContain('aria-label="Quick actions"');
    expect(labelled).not.toContain("aria-labelledby=");
  });

  it("supports filter modes and loopFocus=false", async () => {
    const html = await renderToString(() => (
      <Command.Root filter="none" loopFocus={false} disabled>
        <Command.Input aria-label="Search" />
        <Command.List>
          <Command.Item value="one" closeOnClick={false}>
            One
          </Command.Item>
          <Command.LinkItem href="/two" closeOnClick={false}>
            Two
          </Command.LinkItem>
        </Command.List>
      </Command.Root>
    ));
    expect(html).toContain('filter="none"');
    expect(html).toContain('data-loop-focus="false"');
    expect(html).not.toContain(" loop=");
    expect(html.match(/data-close-on-click="false"/g)).toHaveLength(2);
    expect(html).not.toContain("data-close-on-select");
    expect(html).toContain("disabled");
  });

  it("emits grid ARIA roles in SSR HTML when wrapping VirtualGrid", async () => {
    const items = Array.from({ length: 12 }, (_, i) => ({ id: `i-${i}`, label: `Item ${i}` }));
    const commandHtml = await renderToString(() => (
      <Command.Root filter="none">
        <Command.Input aria-label="Filter grid" />
        <Command.List aria-label="Grid commands">
          <VirtualGrid items={items} itemKey={(item) => item.id} columns={4} size={40} initial={8}>
            {(cell) => <Command.Item value={cell.item.id}>{cell.item.label}</Command.Item>}
          </VirtualGrid>
        </Command.List>
      </Command.Root>
    ));
    expect(commandHtml).toMatch(/role="?grid"?/);
    expect(commandHtml).toContain('aria-rowcount="3"');
    expect(commandHtml).toContain('aria-colcount="4"');
    expect(commandHtml).toContain('aria-haspopup="grid"');
    expect(commandHtml).toMatch(/<div[^>]*role="?row"?/);
    expect(commandHtml).not.toMatch(/<li[^>]*role="?row"?/);
    expect(commandHtml).toMatch(/role="?gridcell"?/);
    expect(commandHtml).not.toMatch(/role="?listbox"?/);

    const comboboxHtml = await renderToString(() => (
      <Combobox.Root filter="none">
        <Combobox.Label>Pick icon</Combobox.Label>
        <Combobox.Input />
        <Combobox.Trigger aria-label="Toggle grid" />
        <Combobox.List>
          <VirtualGrid items={items} itemKey={(item) => item.id} columns={4} size={40} initial={8}>
            {(cell) => <Combobox.Item value={cell.item.id}>{cell.item.label}</Combobox.Item>}
          </VirtualGrid>
        </Combobox.List>
      </Combobox.Root>
    ));
    expect(comboboxHtml).toMatch(/role="?grid"?/);
    expect(comboboxHtml.match(/aria-haspopup="grid"/g)).toHaveLength(2);
    expect(comboboxHtml).toContain('aria-rowcount="3"');
    expect(comboboxHtml).toContain('aria-colcount="4"');
    expect(comboboxHtml).not.toMatch(/role="?listbox"?/);
  });

  it("throws when parts are rendered outside Command.Root or GroupLabel outside Group", async () => {
    await expect(renderToString(() => <Command.Input />)).rejects.toThrow(/<Command\.Root>/);
    await expect(
      renderToString(() => (
        <Command.Root>
          <Command.GroupLabel>Oops</Command.GroupLabel>
        </Command.Root>
      )),
    ).rejects.toThrow(/<Command\.Group>/);
  });
});
