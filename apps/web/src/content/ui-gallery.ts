// The /ui gallery and the layout of a component page (TASK-614, decision-90), both read from the
// pages @lumiose/ui ships (packages/ui/docs), so a new component appears without a hand edit.
//
// - The gallery lists the pages of the "Components" section of the UI's llms.txt: the package's
//   docs test requires a page there for every exported component. Each cell runs the page's first
//   live demo (its first `tsx check` example that can be one, ./ui-demos.ts).
// - A component page leads with that demo, then its usage beside its props. Usage is the page's
//   import block (the code before its first section) and the snippet of its Anatomy section; the
//   props are the first table of its API section. The rest of the page follows as written. This
//   reads the template every component page follows (decision-64) and adds no authoring syntax.

import { uiPages, type DocBlock, type DocPage } from "./docs.ts";

/** The section of the UI's llms.txt that holds one page per component. */
export const COMPONENTS = "Components";

export type GalleryCategory = "inputs" | "overlays" | "navigation" | "feedback";

export interface GalleryCategoryInfo {
  id: GalleryCategory;
  label: string;
  count: number;
}

const CATEGORY_LABELS: readonly { id: GalleryCategory; label: string }[] = [
  { id: "inputs", label: "Inputs & Forms" },
  { id: "overlays", label: "Overlays & Menus" },
  { id: "navigation", label: "Navigation" },
  { id: "feedback", label: "Feedback & Virtual" },
];

const COMPONENT_CATEGORIES: Readonly<Record<string, GalleryCategory>> = {
  "angle-slider": "inputs",
  autocomplete: "inputs",
  button: "inputs",
  checkbox: "inputs",
  "checkbox-group": "inputs",
  clipboard: "inputs",
  "color-field": "inputs",
  combobox: "inputs",
  "date-field": "inputs",
  editable: "inputs",
  field: "inputs",
  fieldset: "inputs",
  "file-upload": "inputs",
  form: "inputs",
  "inline-autocomplete": "inputs",
  input: "inputs",
  "input-group": "inputs",
  "number-field": "inputs",
  "otp-field": "inputs",
  "password-field": "inputs",
  "radio-group": "inputs",
  select: "inputs",
  slider: "inputs",
  switch: "inputs",
  textarea: "inputs",
  toggle: "inputs",
  "toggle-group": "inputs",
  "context-menu": "overlays",
  command: "overlays",
  dialog: "overlays",
  drawer: "overlays",
  menu: "overlays",
  menubar: "overlays",
  popover: "overlays",
  "preview-card": "overlays",
  tooltip: "overlays",
  accordion: "navigation",
  breadcrumb: "navigation",
  collapsible: "navigation",
  "navigation-menu": "navigation",
  pagination: "navigation",
  "scroll-area": "navigation",
  separator: "navigation",
  splitter: "navigation",
  steps: "navigation",
  tabs: "navigation",
  toolbar: "navigation",
  alert: "feedback",
  avatar: "feedback",
  marquee: "feedback",
  meter: "feedback",
  progress: "feedback",
  spinner: "feedback",
  toast: "feedback",
  "virtual-grid": "feedback",
  "virtual-list": "feedback",
  "virtual-table": "feedback",
};

export type UiDemoRef = NonNullable<Extract<DocBlock, { kind: "code" }>["demo"]>;

export interface GalleryCell {
  page: DocPage;
  /** The page's first live demo. */
  demo: UiDemoRef;
  /** The gallery filter group for this component. */
  category: GalleryCategory;
}

/** Category of a component page, defaulting to feedback for any new ungrouped page. */
export function componentCategory(path: string): GalleryCategory {
  return COMPONENT_CATEGORIES[path] ?? "feedback";
}

/** Non-empty category tabs with live counts from the gallery cells. */
export function galleryCategories(cells: readonly GalleryCell[]): GalleryCategoryInfo[] {
  return CATEGORY_LABELS.map(({ id, label }) => ({
    id,
    label,
    count: cells.filter((cell) => cell.category === id).length,
  })).filter((entry) => entry.count > 0);
}

/** Whether a UI page documents a component (the others are the overview and the guides). */
export function isComponentPage(page: DocPage): boolean {
  return page.section === COMPONENTS;
}

/** The first live demo of a page, in page order. */
export function firstDemo(page: DocPage): UiDemoRef | undefined {
  for (const block of page.blocks) {
    if (block.kind === "code" && block.demo !== undefined) return block.demo;
  }
  return undefined;
}

/** Every component page with its demo, in the order of the UI's llms.txt. */
export function uiGallery(): GalleryCell[] {
  return uiPages()
    .filter(isComponentPage)
    .map((page) => {
      const demo = firstDemo(page);
      if (demo === undefined) {
        throw new Error(
          `packages/ui/docs/${page.path}.md has no live demo for the /ui gallery: give it a ` +
            "`tsx check` example that exports one component without props.",
        );
      }
      return { page, demo, category: componentCategory(page.path) };
    });
}

/** A live example of a page, for its "On this page" navigation. */
export interface PageExample {
  /** The demo's id (`dialog-1`). */
  id: string;
  /** The example's name: its `###` heading, or its component's name in words. */
  label: string;
}

/**
 * An example component's name in words: `DeleteProject` reads "Delete project", `OTPField` "OTP
 * field". Undefined when the code exports no function or constant.
 */
export function exampleName(code: string): string | undefined {
  const name = /^export (?:default )?(?:async )?(?:function\*?|const|let) ([A-Za-z_$][\w$]*)/m.exec(
    code,
  )?.[1];
  if (name === undefined) return undefined;
  const words = name
    .replace(/[_$]+/g, " ")
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .trim()
    .split(/\s+/);
  // Acronyms keep their capitals; the other words after the first are lower case.
  return words
    .map((word, index) =>
      index === 0
        ? word.charAt(0).toUpperCase() + word.slice(1)
        : /^[A-Z0-9]{2,}$/.test(word)
          ? word
          : word.toLowerCase(),
    )
    .join(" ");
}

/**
 * A page's live examples in page order, each named by the `###` heading it opens (the first demo
 * after that heading), else by its component's name, else by its number.
 */
export function pageExamples(page: DocPage): PageExample[] {
  const examples: PageExample[] = [];
  /** The open `###` heading's text, until a demo or a `##` heading takes it. */
  let heading: string | undefined;
  for (const block of page.blocks) {
    if (block.kind === "html") {
      for (const [, h2, h3] of block.html.matchAll(LANDMARK)) {
        if (h2 !== undefined) heading = undefined;
        else if (h3 !== undefined) heading = plainText(h3);
      }
    } else if (block.kind === "code" && block.demo !== undefined) {
      const label = heading ?? exampleName(block.code) ?? `Example ${examples.length + 1}`;
      examples.push({ id: block.demo.id, label });
      heading = undefined;
    }
  }
  return examples;
}

/** The text of a heading's HTML, its entities decoded. */
function plainText(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
}

export interface ComponentLayout {
  /** The demo at the top of the page. */
  demo?: UiDemoRef;
  /** The code of the example whose demo runs at the top. */
  demoCode?: { code: string; lang: string; title?: string };
  /** The import block and the Anatomy snippet, as one code sample. */
  usage?: string;
  /** The first table of the API section, as HTML, with the heading it sits under. */
  props?: { html: string; part: string };
  /** The rest of the page: its blocks without the ones that moved into `usage`. */
  blocks: DocBlock[];
}

/** A `##` heading, a `###` heading or a table, in the order a run of HTML has them. */
const LANDMARK =
  /<h2 id="([^"]*)"|<h3 [^>]*>(?:<a class="anchor"[\s\S]*?<\/a>)?([\s\S]*?)<\/h3>|(<div class="table"[^>]*>[\s\S]*?<\/table>\s*<\/div>)/g;

/** The parts of a component page that its head shows, and the blocks left for its body. */
export function componentLayout(page: DocPage): ComponentLayout {
  const usage: string[] = [];
  const blocks: DocBlock[] = [];
  let props: ComponentLayout["props"];
  /** The id of the open `##` section, and the text of the `###` heading open inside it. */
  let section: string | undefined;
  let part = "";
  let imports = false;
  let anatomy = false;
  for (const block of page.blocks) {
    if (block.kind === "html") {
      for (const [, h2, h3, table] of block.html.matchAll(LANDMARK)) {
        if (h2 !== undefined) {
          section = h2;
          part = "";
        } else if (h3 !== undefined) {
          part = h3.replace(/<[^>]+>/g, "").trim();
        } else if (table !== undefined && section === "api" && props === undefined) {
          // The copy at the top of the page is a region of its own, named apart from the API's.
          const name = part === "" ? "Props" : `Props of ${part}`;
          props = { html: table.replace(/aria-label="[^"]*"/, `aria-label="${name}"`), part };
        }
      }
    } else if (block.kind === "code" && block.demo === undefined) {
      // The import block comes before every section; the Anatomy snippet opens its section.
      if (section === undefined && !imports && /^[jt]sx?$/.test(block.lang)) {
        imports = true;
        usage.push(block.code.trim());
        continue;
      }
      if (section === "anatomy" && !anatomy && /^[jt]sx$/.test(block.lang)) {
        anatomy = true;
        usage.push(block.code.trim());
        continue;
      }
    }
    blocks.push(block);
  }
  const top = page.blocks.find(
    (block): block is Extract<DocBlock, { kind: "code" }> =>
      block.kind === "code" && block.demo !== undefined,
  );
  return {
    ...(top === undefined
      ? {}
      : {
          demo: top.demo!,
          demoCode: {
            code: top.code,
            lang: top.lang,
            ...(top.title === undefined ? {} : { title: top.title }),
          },
        }),
    ...(usage.length > 0 ? { usage: usage.join("\n\n") } : {}),
    ...(props === undefined ? {} : { props }),
    blocks,
  };
}
