import "./preview-reset.css";
import type { Block } from "../content/blocks.ts";

type Example = (props: { id: string }) => JSX.Element;
const examples = import.meta.glob<Record<string, Example>>("../ui-blocks/*.tsx", { eager: true });

export function BlockPreview({ block, side }: { block: Block; side: string }) {
  const Example = examples["../ui-blocks/" + block.slug + ".tsx"]![block.name]!;
  return <Example id={side + "-" + block.slug} />;
}
