const gallery = document.getElementById("blocks");
function selectExample() {
  const links = gallery.querySelectorAll("[data-block-link]");
  const name = new URLSearchParams(location.search).get("block");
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
  const code = button.closest(".block-file").querySelector("code");
  const status = button.closest("details").querySelector('[role="status"]');
  try {
    await navigator.clipboard.writeText(code.textContent);
    button.textContent = "Copied";
    status.textContent = button.getAttribute("aria-label").slice(5) + " copied.";
    setTimeout(() => (button.textContent = "Copy"), 1800);
  } catch {
    code.parentElement.focus();
    getSelection()?.selectAllChildren(code);
    button.textContent = "Selected";
    status.textContent = "Clipboard unavailable. Use your keyboard to copy the selection.";
  }
});
addEventListener("popstate", selectExample);
selectExample();
