// Versioned Browser support sections. Keep shared feature versions here so one change
// reaches every affected page through docs:gen. Test runner versions are separate.
const detailsName = "Chrome 120, Firefox 130, Safari 17.2";
const findInPage = "Chrome 97, Firefox 139";
const detailsContent = "Chrome 131, Firefox 143, Safari 18.4";
const has = "Chrome and Edge 105, Firefox 121, Safari 15.4";
const invokers = "Chrome and Edge 135, Firefox 144, Safari 26.2";
const popovers = "Chrome and Edge 114, Firefox 125, Safari 17";
const source = "Chrome 137, Firefox 144, Safari 26";
const anchors = "Chrome and Edge 125, Firefox 147, Safari 26";
const fullAnchors = "Safari 27";
const fixedAnchorBug = "Safari 27.0";
const closeWatcher = "Chrome 126, Firefox 149";
const closedBy = "Chrome 134 and Firefox 141";
const fieldSizing = "Chrome and Edge 123, Firefox 152, Safari 26.2";
const customSelect = "Chrome and Edge 135, Safari 27";

export const browserSupport: Record<string, string> = {
  accordion: `- **\`<details name>\`** (one open item at a time): ${detailsName}. Older
  browsers let several items open.
- **Find-in-page and links into a closed item** open it: ${findInPage}. Safari has not
  shipped it yet (WebKit bug 304174): there, find-in-page skips a closed item.
- **\`::details-content\`**, which the closing transition needs: ${detailsContent}. Elsewhere a panel disappears at once when its item closes.`,
  "angle-slider": `- **Custom elements, Pointer Events (\`setPointerCapture\`), \`MutationObserver\`, CSS \`rotate\`, and
  \`Intl.NumberFormat\` unit degrees**: every supported browser (Chrome, Edge, Firefox, Safari).
- **\`:has()\`** (for the default theme's circular focus ring): ${has}.`,
  avatar: `- **The \`scripting\` media query**, which keeps a loading image hidden only where scripts run:
  Chrome and Edge 120, Firefox 113, Safari 17. Elsewhere a loading image shows as it arrives.
- **CSS grid and \`visibility\`**: every browser.`,
  clipboard: `- **Clipboard API (\`navigator.clipboard.writeText\`)**: requires a secure context (HTTPS or
  \`localhost\`). When unavailable or rejected, \`<lu-clipboard>\` enters \`data-failed\` and announces
  the localized failure label.
- **Invoker Commands (\`command="--copy"\`, \`commandfor\`)**: ${invokers};
  earlier browsers use the built-in click listener fallback automatically.
- **Custom elements and \`:has()\`**: every supported browser.`,
  collapsible: `- **\`<details>\` and \`<summary>\`**: every browser. **\`name\`** (exclusive groups): ${detailsName}.
- **Find-in-page and links into a closed panel** open it: ${findInPage}. Safari has not
  shipped it yet (WebKit bug 304174): there, find-in-page skips a closed panel.
- **\`::details-content\`**, which the closing transition needs: ${detailsContent}. Elsewhere the panel disappears at once when it closes.`,
  "color-field": `- **\`<input type="color">\`, \`<datalist>\`, custom elements, and \`MutationObserver\`**: every
  supported browser (Chrome, Edge, Firefox, macOS Safari, iOS Safari).
- **\`:has()\`**: ${has}.
- **\`alpha\` and \`colorspace\`**: forward-compatible WHATWG HTML attributes; unsupported browsers
  ignore them and fall back to standard opaque sRGB picking.`,
  combobox: `- **Form-associated custom elements** (\`ElementInternals\`): Chrome and Edge 77, Firefox 98,
  Safari 16.4.
- **Popovers**: ${popovers}. **\`showPopover({ source })\`**: ${source}; older browsers open the popup the same way.
- **CSS anchor positioning** places the popup: ${anchors} (partial support, full support in ${fullAnchors}). Elsewhere the script places it with the same sides, alignment, offsets and flips.
- **Invoker commands**: ${invokers}; elsewhere the element handles the
  buttons' clicks.
- **\`CloseWatcher\`**, for the Android back gesture on a popup opened by a click, a tap or a key:
  ${closeWatcher}. Escape is handled on its own in every browser, one layer at a time.`,
  "context-menu": `- **CSS anchor positioning**: ${anchors}. Elsewhere the script
  places the popup at the pointer.
- **Long press**: iOS fires no \`contextmenu\` on one, so the script times it; Android's
  \`contextmenu\` after a long press is ignored.
- **The ContextMenu key and Shift+F10**: Windows and Linux keyboards; on macOS, only Shift+F10
  where the keyboard has F10.`,
  "date-field": `- **\`input.showPicker()\`**: Chrome and Edge 99, Firefox 101, Safari 16. Where it is blocked or
  missing, the trigger only focuses the input. Safari on macOS has no time picker: there the
  trigger of a \`type="time"\` field focuses its first segment, for typing or the arrow keys.
- **\`:has()\`**: ${has}.
- **The trigger** shows in Chrome, Edge and Safari. Chrome and Edge hide their own indicator
  (\`::-webkit-calendar-picker-indicator\`) in its favour; Safari on macOS draws none. Firefox keeps
  its own picker button instead.
- **Custom elements and \`MutationObserver\`**: every supported browser.`,
  dialog: `- **Invoker commands** (\`command\`, \`commandfor\`) open and close the dialog: ${invokers}. In older browsers the client script stands in for them; without
  JavaScript the trigger and the close buttons do nothing there.
- **\`closedby\`**: ${closedBy}; Safari only in Technology Preview. Elsewhere the
  client script closes the dialog on a click outside; without JavaScript only Escape does.
- **Exit animations** that keep the dialog in the top layer (\`overlay\`) are Chromium-only.
  Elsewhere the dialog leaves the top layer as soon as it starts closing.
- **Scroll timelines** (\`animation-timeline: scroll()\`) keep the scroll lock's gutter off a page
  that fits the window without JavaScript: Chrome and Edge 115, Safari 26. In Firefox, until the
  client script runs or without JavaScript, such a page keeps the gutter while a dialog is open:
  with classic scrollbars, an empty strip at its inline end.`,
  editable: `- **Custom elements and \`:has()\`**: every supported browser.
- **\`field-sizing: content\`** (for \`autoResize\`): ${fieldSizing}. Earlier browsers use the sizing script.`,
  field: `- **Constraint validation**, \`:user-invalid\` (Chrome 119, Firefox 88, Safari 16.5) and the
  \`invalid\` event: in every supported browser.
- **\`<output for>\`**: in every browser; Chromium and screen readers include an output's text in
  the control's description. Playwright's own \`toHaveAccessibleDescription\` leaves it out; the
  @lumiose/ui tests read Chromium's computation instead.`,
  "inline-autocomplete": `Every browser with \`<dialog>\`/\`popover\` support (${popovers})
for the top-layer popup. Caret anchoring uses an off-screen mirror element with \`place()\` in every
browser. Text insertion uses \`document.execCommand("insertText")\` to preserve native undo history
and falls back to \`setRangeText()\` plus an \`input\` event.`,
  "input-group": `- **\`:has()\`**: ${has}.
- **Logical flex properties and \`MutationObserver\`**: every supported browser.`,
  marquee: `- **Custom elements, \`ResizeObserver\`, \`IntersectionObserver\`, and \`inert\`**: every supported
  browser (Chrome 102+, Safari 15.5+, Firefox 112+).`,
  menu: `- **Popovers and \`popovertarget\`**: ${popovers}.
- **CSS anchor positioning** places the popup: ${anchors}
  (partial support, full support in ${fullAnchors}). Elsewhere the client script places the popup with the same sides,
  alignment, offsets and flips; without JavaScript it shows where the browser shows any popover,
  in the middle of the viewport, and still works. ${fixedAnchorBug} places a submenu a page scroll away
  from its trigger, out of view on a scrolled page: there the script places submenus too.
- **\`showPopover({ source })\`**, which ties a popup the script opens to its trigger: ${source}. Older browsers open it the same way.
- **\`CloseWatcher\`**, for the Android back gesture on a menu opened by a click, a tap or a key:
  ${closeWatcher}. Escape is handled on its own in every browser, one layer at a time.
- **Exit animations** that keep the popup in the top layer while it fades (\`overlay\`) are
  Chromium-only.`,
  menubar: `As for [Menu](menu.md#browser-support): popovers everywhere current, CSS anchor positioning in
${anchors} (elsewhere the script places the popups).`,
  "navigation-menu": `- **Popovers and \`popovertarget\`**: every current browser.
- **CSS anchor positioning**: ${anchors}. Elsewhere the script
  places the contents next to their triggers.
- **Exit animations** that keep a content in the top layer (\`overlay\`) are Chromium-only.`,
  "password-field": `- **\`:has()\`**: ${has}.
- **Custom elements and \`MutationObserver\`**: every supported browser.`,
  popover: `- **Popover and \`popovertarget\`**: every current browser (Baseline 2024).
- **Invoker commands and \`closedby\`** (a modal popover): ${invokers} for
  commands; ${closedBy} for \`closedby\`. Elsewhere Dialog's script stands in.
- **CSS anchor positioning**: ${anchors}. Elsewhere the client
  script places the popup; without JavaScript there it opens in the middle of the viewport.
  ${fixedAnchorBug} places a popup whose trigger is in a fixed box (a dialog, another popover) a page
  scroll away on a scrolled page: there the script places it too.
- Safari and Firefox do not follow a trigger moved by a CSS \`transform\`.`,
  "scroll-area": `Chrome and Edge 133 and later use
[\`scroll-initial-target\`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-initial-target)
to start at the end. Without JavaScript, browsers that align overflowing content to the end,
including WebKit 26.6, also start there. With JavaScript, Firefox and Safari scroll to the end
on upgrade.

\`scrollbar-width: none\` and \`::-webkit-scrollbar\`, ResizeObserver, MutationObserver and pointer
capture work in every supported browser. Invoker commands (\`command="--scroll-to-bottom"\`) fall
back to a click listener where \`HTMLButtonElement.prototype.command\` is unavailable.`,
  select: `- **Customizable select** (\`appearance: base-select\`, \`::picker(select)\`, \`<selectedcontent>\`, a
  \`<button>\` and rich content inside \`<select>\`): ${customSelect} (the end-to-end
  tests run it in Chromium and WebKit 26.6). Firefox has none yet: it shows its classic select,
  styled by the theme when closed (the same padding, and a chevron drawn as a background in place
  of \`::picker-icon\`), with the options' text (or their \`label\`).
- From Chrome 158, clicking a label also opens the picker of a customizable select.
- Firefox 155 keeps the \`Trigger\` and the tags inside options in the DOM (\`select.css\` hides the
  \`Trigger\`). Older browsers without customizable select drop them from server HTML, so an
  island's select falls back to rendering on the client there
  ([LUM4006](https://lumiose.dev/docs/errors/LUM4006/)).
- **Typeahead** matches an option's text, or its \`label\`: give options whose content starts with
  an icon (an emoji, a symbol) a \`label\`.
- **\`:open\`** comes with customizable select.`,
  slider: `Native range inputs: every browser. Vertical sliders use \`writing-mode: vertical-lr\` on the thumbs
(Chrome 124, Safari 17.4, Firefox 120 and later).`,
  tabs: `- **Custom elements** (\`<lu-tabs>\`) and everything the element uses: every current browser.
- The default theme's vertical tabs follow the direction with logical properties
  (\`border-inline-end\`): every current browser.
- **CSS anchor positioning** places \`Tabs.Indicator\` before the script runs: ${anchors}. Elsewhere it appears once the script has measured the selected tab.`,
  textarea: `Every browser for the native \`<textarea>\`. \`field-sizing: content\` is supported in ${fieldSizing}; earlier browsers use the progressive-enhancement script
when \`autoResize\` is enabled.`,
  toast: `- **Popover**: every current browser. Without it, toasts stay out of the top layer.
- **Invoker commands** (\`Toast.Close\`): ${invokers}; elsewhere the
  script handles the close button's click.`,
  tooltip: `- **\`popover="hint"\`**: Chrome and Edge from 133 (complete in 151), Firefox from 149 (complete in
  153). Safari reads it as \`popover="manual"\`: the client script does the same work there.
- **CSS anchor positioning**: ${anchors}. Elsewhere the client
  script places the tip.`,
};
