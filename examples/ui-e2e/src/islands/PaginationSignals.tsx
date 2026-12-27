import { Pagination } from "@lumiose/ui";
import { signal } from "lumiose";

export function PaginationSignals() {
  const page = signal(1);
  const pages = [1, 2, 3, 4];

  return (
    <section aria-labelledby="island-heading">
      <h2 id="island-heading">Interactive pages</h2>
      <Pagination.Root class="lu-pagination" data-testid="island-pagination">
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
      <p data-testid="page-status">Page {page()}</p>
    </section>
  );
}
