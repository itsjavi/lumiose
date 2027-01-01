import { blocks, type Block } from "../content/blocks.ts";
import { link } from "../lib/site.ts";
import { PageMeta } from "./PageMeta.tsx";
import { BlockPreview } from "./BlockPreview.tsx";
import "./blocks.css";
import script from "./blocks.js?raw";

function Source({ file, code }: { file: string; code: string }) {
  return (
    <div class="block-file">
      <div>
        <span>
          <strong>{file}</strong> <span role="status"></span>
        </span>
        <button type="button" aria-label={"Copy " + file}>
          Copy
        </button>
      </div>
      <pre tabindex={0}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Setup({ block }: { block: Block }) {
  return (
    <details class="block-setup" id={"source-" + block.slug}>
      <summary>View source and setup</summary>
      <p>
        Run this in your Lumiose project with <code>@lumiose/ui</code> installed.
      </p>
      <Source file="Terminal" code={"npx lumiose ui add " + block.components.join(" ")} />
      <p>Load these styles once in your root layout, before any theme overrides.</p>
      <Source
        file="src/routes/layout.stsx"
        code={'import "@lumiose/ui/styles.css";\nimport "#/components/ui/ui.css";'}
      />
      <p>Save the files below and render the block in your page. Give each copy its own ID.</p>
      <Source
        file="Page example"
        code={
          "import { " +
          block.name +
          ' } from "#/components/' +
          block.slug +
          '.tsx";\n\nexport default function Page() {\n  return <' +
          block.name +
          ' id="' +
          block.slug +
          '" />;\n}'
        }
      />
      {block.files.map((file) => (
        <Source file={"src/components/" + file.filename} code={file.code} />
      ))}
    </details>
  );
}

export function Blocks() {
  return (
    <div id="blocks">
      <PageMeta
        title="Blocks · Lumiose UI"
        description="Try working Lumiose UI examples and copy the components, styles and local interactions into your app."
      />
      <header class="blocks-head">
        <a href={link("/ui/")}>UI</a> / <h1>Blocks</h1>
      </header>
      <nav aria-label="Blocks">
        {blocks.map((block) => (
          <a href={"#block-" + block.slug} data-block-link={block.slug}>
            {block.title}
          </a>
        ))}
      </nav>
      {blocks.map((block) => (
        <section id={"block-" + block.slug} data-example={block.slug}>
          <header>
            <div>
              <h2>{block.title}</h2>
              <p>{block.description}</p>
            </div>
            <a href={link("/ui/theme-editor/?block=" + block.slug)}>Open in theme editor →</a>
          </header>
          <div class="block-live">
            <BlockPreview block={block} side="gallery" />
          </div>
          <Setup block={block} />
        </section>
      ))}
      <script type="module" innerHTML={script} />
    </div>
  );
}
