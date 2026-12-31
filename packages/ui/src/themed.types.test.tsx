import { expect, it } from "vitest";
import { Badge, type BadgeVariant } from "../themed/badge.tsx";
import { Button, type ButtonVariant } from "../themed/button.tsx";

// The type checker verifies these: `variant` takes only the looks the theme styles (TASK-663).
export function Typed() {
  const look: ButtonVariant = "primary";
  const tag: BadgeVariant = "secondary";
  return (
    <>
      <Button variant={look}>Save</Button>
      <Badge variant={tag}>New</Badge>
      {/* @ts-expect-error: "danger" is not a Button variant */}
      <Button variant="danger">Delete</Button>
      {/* @ts-expect-error: the plain look is an omitted variant, not "default" */}
      <Button variant="default">Cancel</Button>
      {/* @ts-expect-error: "primary" is a Button variant, not a Badge one */}
      <Badge variant="primary">New</Badge>
    </>
  );
}

it("type-checks the themed variants", () => {
  expect(Typed).toBeTypeOf("function");
});
