// Attribute values read once the HTML around them has rendered (internal, TASK-690).
//
// A compiled server template writes an element's attributes before its later siblings render,
// so a part cannot point at something rendered after it (a control listing the descriptions that
// follow it, a label naming a control's id). `later(get)` as an attribute value defers the read:
// `attr()` writes a placeholder, and the renderer replaces it with `attr(name, get())` once the
// HTML of its flush unit (the shell, or one streamed `<Suspense>` boundary) is complete, before
// any of it is sent (./attrs.ts, ./render.ts). `get` runs outside the component: no context.
//
// This module has no dependencies, so universal code (`@lumiose/ui`) can import it; it must call
// `later()` only on the server (`isServer`), since the client writes attributes as they are.

/** A deferred attribute value (see the module comment). */
export class Later {
  readonly get: () => unknown;

  constructor(get: () => unknown) {
    this.get = get;
  }
}

/**
 * On the server, an attribute value that `get` returns once the HTML of its flush unit has
 * rendered. Typed as the value, so it fits any attribute; only `attr()` and `spreadAttrs()` take
 * it (not `class` or `style`).
 */
export function later<T>(get: () => T): T {
  return new Later(get) as unknown as T;
}

/** Shared by all attributes of one render, including nested reads through settle(). */
export type LaterValues = Map<Later, { value: unknown } | { error: unknown }>;
let reading: LaterValues | undefined;

/** Read a chain of deferred values, caching both outcomes during synchronous attribute resolution. */
export function settle(value: unknown, values = reading): unknown {
  while (value instanceof Later) {
    if (!values) {
      value = value.get();
      continue;
    }
    let result = values.get(value);
    if (!result) {
      const previous = reading;
      reading = values;
      try {
        result = { value: value.get() };
      } catch (error) {
        result = { error };
      } finally {
        reading = previous;
      }
      values.set(value, result);
    }
    if ("error" in result) throw result.error;
    value = result.value;
  }
  return value;
}

/** Internal owner context. Capture the predicate when a part registers, read it at flush. */
export const IN_OUTPUT = Symbol("inOutput");
