import { expect, it } from "vitest";
import { withStyle } from "./placement.ts";

it("keeps the names of both popups on a single anchor", () => {
  const menu = { "anchor-name": "--menu" };
  expect(withStyle({ color: "red", "anchor-name": "--tip" }, menu)).toEqual({
    color: "red",
    "anchor-name": "--menu, --tip",
  });
  expect(withStyle("color:red;anchor-name: --tip;display:block", menu)).toBe(
    "color:red;anchor-name: --menu, --tip;display:block",
  );
});
