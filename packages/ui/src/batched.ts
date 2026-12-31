// The components' native listeners (`on:`) run inside `batch()`, as Lumiose's delegated event
// handlers do (TASK-540): the signal writes of a listener and of the callbacks it calls
// (`onValueChange`, `onOpenChange`, …) render together, before the event's dispatch returns, so
// the DOM is current right after it instead of a microtask later.
import { batch, untrack } from "lumiose";

/** `listener`, run inside `batch()`. */
export const batched =
  <E>(listener: (event: E) => void) =>
  (event: E): void =>
    batch(() => listener(event));

/**
 * A part's own listener for an event that its caller may listen to as well (TASK-652). A part
 * spreads the caller's props and then sets its own `on:x`, which would replace the caller's
 * `on:x`: this runs the caller's handler first, then the part's, inside one `batch()`, each with
 * the element as `this`, as a native listener has it.
 *
 * Create this once in the part, outside the JSX. A spread re-reads all its props on any change.
 * The listener keeps its identity and reads the current caller at dispatch, without subscribing
 * an effect that happened to fire the event (TASK-692).
 *
 * The part's own always runs, also when the caller's throws, so the part's state follows the
 * element. Errors still propagate: the one that threw, or an `AggregateError` with the caller's
 * error first and the part's second when both throw (its `cause` is the part's).
 */
export function chained<E>(
  caller: () => ((event: E) => void) | undefined,
  own: (event: E) => void,
): (event: E) => void {
  return function (this: unknown, event: E): void {
    batch(() => {
      let failed = false;
      let error: unknown;
      try {
        untrack(caller)?.call(this, event);
      } catch (thrown) {
        failed = true;
        error = thrown;
      }
      try {
        own.call(this, event);
      } catch (thrown) {
        if (failed) {
          throw new AggregateError([error, thrown], "A caller's handler and the part's own threw", {
            cause: thrown,
          });
        }
        throw thrown;
      }
      if (failed) throw error;
    });
  };
}
