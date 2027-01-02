// Generated from packages/ui/docs/themed-components.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Empty } from "../../../../packages/ui/themed/empty.tsx";

export function EmptyInbox() {
  return (
    <Empty.Root>
      <Empty.Header>
        <Empty.Media variant="icon">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.75"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M3 13 6 5h12l3 8v6H3z" />
            <path d="M3 13h5l2 3h4l2-3h5" />
          </svg>
        </Empty.Media>
        <Empty.Title>Inbox clear</Empty.Title>
        <Empty.Description>New messages will appear here.</Empty.Description>
      </Empty.Header>
      <Empty.Content>
        <a href="mailto:">Write a message</a>
      </Empty.Content>
    </Empty.Root>
  );
}
