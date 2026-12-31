// The release commit replaces this snapshot. Never read the workspace's themed/ files here.
// GitHub Pages serves the prerendered .json files with its own MIME type and cache policy.
import type { Endpoint } from "lumiose";
import snapshot from "../../../registry/snapshot.json" with { type: "json" };

const files = new Map(Object.entries(snapshot));

export function staticPaths() {
  return [...files.keys()].map((item) => ({ params: { item } }));
}

export const GET: Endpoint<"/r/[item]"> = ({ params }) => {
  const file = files.get(params.item);
  return file === undefined ? new Response(null, { status: 404 }) : Response.json(file);
};
