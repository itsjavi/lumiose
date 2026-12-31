// Accordion's client script (decision-62, decision-63): defines `<lu-accordion>`, the light-DOM
// element that Accordion.Root renders, and starts the panels' animation hooks and disabled triggers
// (../collapsible/panel.ts). The items are native `<details>` right inside it, so opening and
// closing, the exclusive group (`name`), Tab order and find-in-page need no script.
//
// It must not import `lumiose`: server-rendered pages load it without the runtime.
import { watchPanels } from "../collapsible/panel.ts";

watchPanels();

export class AccordionElement extends HTMLElement {}

if (!customElements.get("lu-accordion")) customElements.define("lu-accordion", AccordionElement);
