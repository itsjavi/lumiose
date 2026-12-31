import { Command, Dialog } from "@lumiose/ui";
import { onMount, signal } from "lumiose";

export function CommandIsland() {
  const ready = signal(false);
  onMount(() => ready.set(true));
  const query = signal("");
  const last = signal("none");
  const popoverOpen = signal(false);
  const dialogOpen = signal(false);

  return (
    <div data-ready={ready() ? "" : undefined} style={{ display: "grid", gap: "1.5rem" }}>
      <section aria-labelledby="island-inline">
        <h2 id="island-inline">Controlled inline</h2>
        <Command.Root
          class="lu-command"
          bind:value={query}
          onSelect={(value) => last.set(value)}
          data-testid="island-inline-command"
        >
          <Command.Input placeholder="Search…" aria-label="Search inline commands" />
          <Command.List aria-label="Controlled commands">
            <Command.Item value="build" keywords={["compile"]}>
              Build
              <Command.Shortcut>⌘B</Command.Shortcut>
            </Command.Item>
            <Command.Item value="test" keywords={["verify"]}>
              Run tests
            </Command.Item>
            <Command.LinkItem href="#build" disabled={last() !== "build"}>
              Build log
            </Command.LinkItem>
          </Command.List>
          <Command.Empty>No results.</Command.Empty>
        </Command.Root>
        <p data-testid="command-status">
          query={query()} last={last()}
        </p>
      </section>

      <section aria-labelledby="island-popover">
        <h2 id="island-popover">Controlled popover</h2>
        <Command.Root
          class="lu-command"
          bind:open={popoverOpen}
          onSelect={(value) => last.set(value)}
        >
          <Command.Trigger class="lu-button" data-testid="popover-trigger">
            Open popover
          </Command.Trigger>
          <Command.Popup>
            <Command.Input placeholder="Jump…" aria-label="Search popover commands" />
            <Command.List aria-label="Popover commands">
              <Command.Item value="rename">Rename</Command.Item>
              <Command.Item value="export">Export</Command.Item>
            </Command.List>
            <Command.Empty>No results.</Command.Empty>
          </Command.Popup>
        </Command.Root>
      </section>

      <section aria-labelledby="island-dialog">
        <h2 id="island-dialog">Dialog palette</h2>
        <Dialog.Root bind:open={dialogOpen}>
          <Dialog.Trigger class="lu-button" data-testid="dialog-trigger">
            Open palette
          </Dialog.Trigger>
          <Dialog.Popup class="lu-dialog">
            <Dialog.Title
              style={{
                position: "absolute",
                width: "1px",
                height: "1px",
                overflow: "hidden",
              }}
            >
              Command palette
            </Dialog.Title>
            <form method="dialog">
              <Command.Root
                class="lu-command"
                onSelect={(value) => {
                  last.set(value);
                  dialogOpen.set(false);
                }}
              >
                <Command.Input
                  name="query"
                  placeholder="Type a command…"
                  aria-label="Palette search"
                  autofocus
                />
                <Command.List aria-label="Palette commands">
                  <Command.Item value="settings">Settings</Command.Item>
                  <Command.LinkItem href="#private" disabled>
                    {last() === "profile" ? "Private profile" : "Private settings"}
                  </Command.LinkItem>
                  <Command.Item value="profile">Profile</Command.Item>
                  <Command.LinkItem href="#docs">Docs</Command.LinkItem>
                </Command.List>
                <Command.Empty>No results.</Command.Empty>
              </Command.Root>
            </form>
          </Dialog.Popup>
        </Dialog.Root>
      </section>
    </div>
  );
}
