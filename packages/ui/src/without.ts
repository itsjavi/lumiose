// Element props without some keys, for parts that set those keys themselves (a generated `id`,
// an input's `type`). Use it instead of `Omit` on JSX element props: `Omit` goes through
// `keyof`, which folds the element's typed handlers (`"on:close"`, `"on:toggle"`) into their
// `on:${string}` index signature, so a caller's `event.currentTarget` loses its element type.
// A key-remapping mapped type keeps every property and index signature as it is.

/** `T` without the keys `K`, keeping `T`'s typed `on:` handlers. */
export type Without<T, K extends PropertyKey> = {
  [P in keyof T as P extends K ? never : P]: T[P];
};
