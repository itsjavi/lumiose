// Breadcrumb's prop types (TASK-631). Type-level: `pnpm typecheck` checks the JSX below and its
// `@ts-expect-error` lines; the runtime part only keeps Vitest happy. Never rendered.
import { expect, it } from "vitest";
import { Breadcrumb } from "./breadcrumb.tsx";

export function Typed() {
  return (
    <>
      <Breadcrumb.Root aria-label="Trail" class="lu-breadcrumb">
        <Breadcrumb.List class="list">
          <Breadcrumb.Item class="item">
            <Breadcrumb.Link href="/" target="_self">
              Home
            </Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Separator>/</Breadcrumb.Separator>
          <Breadcrumb.Item>
            <Breadcrumb.Ellipsis />
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Page>Current</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
      {/* @ts-expect-error: Breadcrumb.Page renders a span, not an anchor */}
      <Breadcrumb.Page href="/nope">Current</Breadcrumb.Page>
    </>
  );
}

it("is checked by the type checker", () => {
  expect(typeof Typed).toBe("function");
});
