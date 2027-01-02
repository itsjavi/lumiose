import { expect, it } from "vitest";
import { ButtonGroup } from "../themed/button-group.tsx";
import { Empty } from "../themed/empty.tsx";
import { Label } from "../themed/label.tsx";
import { Skeleton } from "../themed/skeleton.tsx";
import { Table } from "../themed/table.tsx";

function Patterns() {
  return (
    <>
      <Empty.Title render="h2" />
      <Empty.Media variant="icon" />
      {/* @ts-expect-error: pass a tag or a renderer */}
      <Empty.Title render={<h2 />} />
      {/* @ts-expect-error: omit variant for plain media */}
      <Empty.Media variant="plain" />
      <ButtonGroup aria-labelledby="tools" orientation="vertical" />
      <ButtonGroup aria-label="Tools" />
      <Table.Root aria-label="Recent invoices" />
      <Table.Root aria-labelledby="invoices" />
      <Skeleton.Item shape="circle" on:click={(event) => event.currentTarget.focus()} />
      {/* @ts-expect-error: a group needs an accessible name */}
      <ButtonGroup />
      {/* @ts-expect-error: a focusable scroll region needs an accessible name */}
      <Table.Root />
      {/* @ts-expect-error: the only orientations are horizontal and vertical */}
      <ButtonGroup aria-label="Tools" orientation="row" />
      {/* @ts-expect-error: disabled is a boolean */}
      <Label disabled="true" />
      {/* @ts-expect-error: selected is a boolean */}
      <Table.Row selected="yes" />
      {/* @ts-expect-error: alignment is logical */}
      <Table.Head align="left" />
      {/* @ts-expect-error: alignment is logical */}
      <Table.Cell align="right" />
      {/* @ts-expect-error: omit shape for a rectangle */}
      <Skeleton.Item shape="square" />
      {/* @ts-expect-error: a decorative item must be empty */}
      <Skeleton.Item>Hidden text</Skeleton.Item>
    </>
  );
}

it("type-checks the patterns and their required labels", () => {
  expect(Patterns).toBeTypeOf("function");
});
