import { signal } from "lumiose";

// Change the collection from the keyboard without moving focus to a separate control.
export function editableRows<T>(initial: T[]) {
  const items = signal(initial);
  function edit(event: KeyboardEvent) {
    if (!(event.target instanceof Element)) return;
    const row = event.target.closest("[data-row]");
    if (!row) return;
    const index = Number(row.getAttribute("aria-posinset")) - 1;
    const at = index >= 0 ? index : Number(row.getAttribute("data-row"));
    const rows = items();
    if (event.key === "Delete") items.set(rows.toSpliced(at, 1));
    if (event.key === "f") items.set(rows.filter((_, i) => i % 2 !== at % 2));
    if (event.key === "r" && rows.length > 1) items.set([rows[1]!, rows[0]!, ...rows.slice(2)]);
  }
  return { items, edit };
}
