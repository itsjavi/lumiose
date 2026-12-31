// The components' native listeners (`on:`) run inside `batch()`, as Lumiose's delegated event
// handlers do (TASK-540): the signal writes of a listener and of the callbacks it calls
// (`onValueChange`, `onOpenChange`, …) render together, before the event's dispatch returns, so
// the DOM is current right after it instead of a microtask later.
import { batch } from "lumiose";

/** `listener`, run inside `batch()`. */
export const batched =
  <E>(listener: (event: E) => void) =>
  (event: E): void =>
    batch(() => listener(event));

/**
 * A part's own listener for an event that its caller may listen to as well (TASK-652). A part
 * spreads the caller's props and then sets its own `on:x`, which would replace the caller's
 * `on:x`: this runs the caller's handler first, then the part's, inside one `batch()`. The part's
 * own always runs, also when the caller's throws (the error still propagates), so the part's state
 * follows the element.
 */
export const chained =
  <E>(caller: ((event: E) => void) | undefined, own: (event: E) => void) =>
  (event: E): void =>
    batch(() => {
      try {
        caller?.(event);
      } finally {
        own(event);
      }
    });
