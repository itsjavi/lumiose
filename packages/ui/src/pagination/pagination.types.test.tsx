// Pagination's prop types (TASK-631). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. Never rendered.
import { expect, it } from "vitest";
import { Pagination } from "./pagination.tsx";

export function Typed() {
  return (
    <>
      <Pagination.Root aria-label="Results" class="lu-pagination">
        <Pagination.List class="list">
          <Pagination.Item class="item">
            <Pagination.Previous href="?page=1" disabled />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link href="?page=1" active>
              1
            </Pagination.Link>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Link onClick={() => {}}>2</Pagination.Link>
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Ellipsis />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next onClick={() => {}} disabled={false}>
              Next page
            </Pagination.Next>
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>
      {/* @ts-expect-error: Previous is not a current page link */}
      <Pagination.Previous active />
      {/* @ts-expect-error: Next is not a current page link */}
      <Pagination.Next active />
    </>
  );
}

it("is checked by the type checker", () => {
  expect(typeof Typed).toBe("function");
});
