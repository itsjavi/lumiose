// Generated from packages/ui/docs/command.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Command } from "../../../../packages/ui/themed/command.tsx";
import { Dialog } from "../../../../packages/ui/themed/dialog.tsx";
import { onCleanup, signal } from "lumiose";

export function CommandPalette() {
  const open = signal(false);
  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      open.update((v) => !v);
    }
  };
  if (typeof document !== "undefined") {
    document.addEventListener("keydown", onKeyDown);
    onCleanup(() => document.removeEventListener("keydown", onKeyDown));
  }
  return (
    <Dialog.Root bind:open={open}>
      <Dialog.Trigger>Command palette (⌘K)</Dialog.Trigger>
      <Dialog.Popup>
        <Dialog.Title
          style={{ position: "absolute", width: "1px", height: "1px", overflow: "hidden" }}
        >
          Command palette
        </Dialog.Title>
        <Command.Root onSelect={() => open.set(false)}>
          <Command.Input placeholder="Search commands…" aria-label="Search commands" autofocus />
          <Command.List aria-label="Commands">
            <Command.Group>
              <Command.GroupLabel>Pages</Command.GroupLabel>
              <Command.LinkItem href="/ui">UI Gallery</Command.LinkItem>
              <Command.LinkItem href="/ui/theming">Theming</Command.LinkItem>
            </Command.Group>
          </Command.List>
          <Command.Empty>No results found.</Command.Empty>
        </Command.Root>
      </Dialog.Popup>
    </Dialog.Root>
  );
}
