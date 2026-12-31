import { Pagination, Spinner } from "@lumiose/ui";
import { effect, signal } from "lumiose";

export function LocalisedLabels() {
  const ready = signal(false);
  const french = signal(false);
  effect(() => ready.set(true));
  return (
    <section>
      <Spinner class="lu-spinner" data-testid="default" />
      <Spinner class="lu-spinner" data-testid="override" lang="fr" />
      <Spinner class="lu-spinner" data-testid="unknown" lang="zz" />
      <Pagination.Root class="lu-pagination" lang={french() ? "fr" : undefined}>
        <Pagination.List>
          <Pagination.Item>
            <Pagination.Previous disabled />
          </Pagination.Item>
          <Pagination.Item>
            <Pagination.Next disabled={!ready()} onClick={() => french.set(!french())} />
          </Pagination.Item>
        </Pagination.List>
      </Pagination.Root>
    </section>
  );
}
