// @vitest-environment happy-dom
// Pagination in the browser (TASK-631): reactive island state for both button mode (no `href`)
// and progressively-enhanced anchor mode (`href` + `onClick`), including disabled click suppression.
import { flush, signal } from "lumiose";
import { render } from "lumiose/dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pagination } from "./pagination.tsx";

let dispose: (() => void) | undefined;

function mount(ui: () => JSX.Element): HTMLElement {
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(ui, container);
  flush();
  return container;
}

afterEach(() => {
  dispose?.();
  document.body.innerHTML = "";
});

describe("Pagination in an island", () => {
  it("updates active page and disabled buttons reactively in button mode", () => {
    const page = signal(1);
    const container = mount(() => (
      <Pagination.Root class="lu-pagination">
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous
              disabled={page() <= 1}
              onClick={() => page.set(Math.max(1, page() - 1))}
            />
          </Pagination.Item>
          {[1, 2, 3].map((n) => (
            <Pagination.Item>
              <Pagination.Link active={page() === n} onClick={() => page.set(n)}>
                {n}
              </Pagination.Link>
            </Pagination.Item>
          ))}
          <Pagination.Item>
            <Pagination.Next
              disabled={page() >= 3}
              onClick={() => page.set(Math.min(3, page() + 1))}
            />
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>
    ));

    const buttons = container.querySelectorAll("button");
    const [prev, one, two, three, next] = Array.from(buttons);
    expect(prev!.disabled).toBe(true);
    expect(one!.getAttribute("aria-current")).toBe("page");
    expect(next!.disabled).toBe(false);

    next!.click();
    flush();
    expect(page()).toBe(2);
    expect(prev!.disabled).toBe(false);
    expect(one!.hasAttribute("aria-current")).toBe(false);
    expect(two!.getAttribute("aria-current")).toBe("page");
    expect(next!.disabled).toBe(false);

    three!.click();
    flush();
    expect(page()).toBe(3);
    expect(next!.disabled).toBe(true);
    expect(three!.getAttribute("aria-current")).toBe("page");
  });

  it("omits href and suppresses onClick while an anchor link is disabled", () => {
    const disabled = signal(true);
    const onPrev = vi.fn();
    const container = mount(() => (
      <Pagination.Root>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous
              href="?page=1"
              disabled={disabled()}
              onClick={(event) => {
                event.preventDefault();
                onPrev();
              }}
            />
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>
    ));

    const link = container.querySelector("a")!;
    expect(link.hasAttribute("href")).toBe(false);
    expect(link.getAttribute("role")).toBe("link");
    expect(link.getAttribute("aria-disabled")).toBe("true");
    link.click();
    expect(onPrev).not.toHaveBeenCalled();

    disabled.set(false);
    flush();
    expect(link.getAttribute("href")).toBe("?page=1");
    expect(link.getAttribute("rel")).toBe("prev");
    expect(link.hasAttribute("aria-disabled")).toBe(false);
    expect(link.hasAttribute("role")).toBe(false);
    link.click();
    expect(onPrev).toHaveBeenCalledTimes(1);
  });
});
