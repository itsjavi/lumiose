// Generated from packages/ui/docs/pagination.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Pagination } from "../../../../packages/ui/themed/pagination.tsx";
import { signal } from "lumiose";

export function InteractivePagination() {
  const page = signal(2);
  const pages = [1, 2, 3, 4, 5];

  return (
    <div style={{ display: "grid", gap: "0.75rem", "justify-items": "center" }}>
      <Pagination.Root aria-label="Results pages">
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous
              disabled={page() <= 1}
              onClick={() => page.set(Math.max(1, page() - 1))}
            />
          </Pagination.Item>
          {pages.map((n) => (
            <Pagination.Item>
              <Pagination.Link active={page() === n} onClick={() => page.set(n)}>
                {n}
              </Pagination.Link>
            </Pagination.Item>
          ))}
          <Pagination.Item>
            <Pagination.Next
              disabled={page() >= pages.length}
              onClick={() => page.set(Math.min(pages.length, page() + 1))}
            />
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>
      <p>
        Page {page()} of {pages.length}
      </p>
    </div>
  );
}
