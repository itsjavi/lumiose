// Generated from packages/ui/docs/themed-components.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Table } from "../../../../packages/ui/themed/table.tsx";

export function RecentInvoices() {
  return (
    <Table.Root aria-label="Recent invoices">
      <thead>
        <Table.Row>
          <Table.Head scope="col">Invoice</Table.Head>
          <Table.Head scope="col" align="end">
            Amount
          </Table.Head>
        </Table.Row>
      </thead>
      <tbody>
        <Table.Row selected>
          <Table.Head scope="row">INV-003</Table.Head>
          <Table.Cell align="end">$250.00</Table.Cell>
        </Table.Row>
      </tbody>
    </Table.Root>
  );
}
