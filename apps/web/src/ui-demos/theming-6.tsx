// Generated from packages/ui/docs/theming.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
export function InvoiceTable() {
  return (
    <div class="lu-table" role="region" tabindex={0} aria-label="Recent invoices">
      <table>
        <caption>Recent invoices</caption>
        <thead>
          <tr>
            <th scope="col">Invoice</th>
            <th scope="col">Status</th>
            <th scope="col" data-align="end">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          <tr data-state="selected">
            <th scope="row">INV-001</th>
            <td>
              <span class="lu-badge">Paid</span>
            </td>
            <td data-align="end">$250.00</td>
          </tr>
          <tr>
            <th scope="row">INV-002</th>
            <td>
              <span class="lu-badge" data-variant="secondary">
                Pending
              </span>
            </td>
            <td data-align="end">$120.00</td>
          </tr>
          <tr>
            <th scope="row">INV-003</th>
            <td>
              <span class="lu-badge" data-variant="destructive">
                Overdue
              </span>
            </td>
            <td data-align="end">$85.00</td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colspan={2}>
              Total
            </th>
            <td data-align="end">$455.00</td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}
