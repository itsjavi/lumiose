const gallery = document.getElementById("blocks");
const links = gallery.querySelectorAll("[data-block-link]");
// Without scripts the links scroll to each example. Keep the picker in view once enhanced.
for (const link of links) link.href = "?block=" + link.dataset.blockLink;
function selectExample() {
  const name = location.hash.startsWith("#block-")
    ? location.hash.slice(7)
    : new URLSearchParams(location.search).get("block");
  const current = Array.from(links).find((a) => a.dataset.blockLink === name) || links[0];
  for (const link of links) {
    if (link === current) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  for (const example of gallery.querySelectorAll("[data-example]")) {
    example.hidden = example.dataset.example !== current.dataset.blockLink;
    const source = example.querySelector(".block-setup");
    if (!example.hidden && location.hash === "#" + source.id) {
      source.open = true;
      source.scrollIntoView({ block: "start" });
    }
  }
}
gallery.addEventListener("click", async (event) => {
  const link = event.target.closest("[data-block-link]");
  if (
    link &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  ) {
    event.preventDefault();
    if (link.href !== location.href) history.pushState(null, "", link.href);
    selectExample();
  }
  const button = event.target.closest(".block-file button");
  if (!button) return;
  const file = button.closest(".block-file");
  const code = file.querySelector("code");
  const status = file.querySelector('[role="status"]');
  const previous = gallery.querySelector('.block-file [role="status"]:not(:empty)');
  if (previous) previous.textContent = "";
  try {
    await navigator.clipboard.writeText(code.textContent);
    status.textContent = "Copied.";
  } catch {
    code.parentElement.focus();
    getSelection()?.selectAllChildren(code);
    status.textContent = "Selected. Use your keyboard to copy.";
  }
});
addEventListener("popstate", selectExample);
selectExample();
gallery.dataset.ready = "true";
