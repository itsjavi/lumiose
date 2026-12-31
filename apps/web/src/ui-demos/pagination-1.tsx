// Generated from packages/ui/docs/pagination.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Pagination } from "../../../../packages/ui/themed/pagination.tsx";

export function ServerPagination() {
  return (
    <Pagination.Root>
      <Pagination.List>
        <Pagination.Item>
          <Pagination.Previous href="#page-1" disabled />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#page-1" active>
            1
          </Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#page-2">2</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#page-3">3</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Ellipsis />
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Link href="#page-10">10</Pagination.Link>
        </Pagination.Item>
        <Pagination.Item>
          <Pagination.Next href="#page-2" />
        </Pagination.Item>
      </Pagination.List>
    </Pagination.Root>
  );
}
