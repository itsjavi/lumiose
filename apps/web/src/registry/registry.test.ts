import { describe, expect, it, vi } from "vitest";
import { GET, staticPaths } from "../routes/r/[item]/route.ts";

// The first UI release with a registry replaces the initially empty index.
vi.mock("./snapshot.json", () => ({
  default: {
    "registry.json": { items: [{ name: "button" }] },
    "button.json": { name: "button", files: [{ content: "release" }] },
  },
}));

const request = (item: string) => GET({ params: { item } } as Parameters<typeof GET>[0]);

describe("the static UI registry", () => {
  it("prerenders exactly the index and items from the release snapshot", async () => {
    expect(staticPaths()).toEqual([
      { params: { item: "registry.json" } },
      { params: { item: "button.json" } },
    ]);
    const response = await request("button.json");
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toEqual({ name: "button", files: [{ content: "release" }] });
    expect((await request("unknown.json")).status).toBe(404);
  });
});
