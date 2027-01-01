import { onMount } from "lumiose";
import { mountEditor } from "./editor.ts";

// The examples are server-rendered, including their own independent controls.
// Mount the editor once without hydrating or replacing any of that markup.
export function EditorStatus() {
  onMount(mountEditor);
  return <span id="note" role="status" />;
}
