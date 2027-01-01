(() => {
  const root = document.currentScript.parentElement;
  const find = (selector) => root.querySelector(selector);
  const rows = [...root.querySelectorAll("[data-member]")];
  const options = [...root.querySelectorAll('[role="option"]')];
  const search = find('input[type="search"]');
  const pages = [...root.querySelectorAll("nav button")];
  const size = Number(root.dataset.size);
  const invite = find("form");
  const contact = invite.querySelector("lu-combobox");
  const notices = find("lu-toast-viewport");
  const guide = find("details");
  let state = {
    query: "",
    page: 0,
    roles: Object.fromEntries(rows.map(({ dataset }) => [dataset.member, dataset.role])),
    demos: [],
    guide: false,
  };

  function render() {
    const { roles, query, demos } = state;
    search.value = query;
    guide.open = state.guide;
    const members = rows.filter((row) => roles[row.dataset.member]);
    const results = members.filter((row) =>
      row.dataset.member.toLowerCase().includes(query.trim().toLowerCase()),
    );
    state.page = Math.min(state.page, Math.max(0, Math.ceil(results.length / size) - 1));
    const start = state.page * size;
    const visible = results.slice(start, start + size);
    for (const row of rows) {
      const name = row.dataset.member;
      row.hidden = !visible.includes(row);
      const role = row.querySelector("select");
      if (role && roles[name]) role.value = roles[name];
      row.querySelector("[data-demos]").hidden = !demos.includes(name);
    }
    for (const option of options) {
      option.setAttribute("aria-disabled", String(!!roles[option.dataset.value]));
    }
    find("[data-invite]").disabled = members.length === rows.length;
    find("[data-count]").textContent =
      members.length === 1 ? "1 member" : members.length + " members";
    find(".team-empty").hidden = results.length > 0;
    find(".team-pages span").textContent = results.length
      ? `${start + 1}–${start + visible.length} of ${results.length}`
      : "0 members found";
    find("nav").hidden = results.length <= size;
    pages.forEach((button, index) => {
      button.parentElement.hidden = index * size >= results.length;
      button.toggleAttribute("data-active", index === state.page);
      if (index === state.page) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    });
  }

  function update(message) {
    render();
    root.dispatchEvent(
      new CustomEvent("teamchange", { bubbles: true, detail: structuredClone(state) }),
    );
    if (message) {
      const notice = find("template").content.cloneNode(true);
      notice.querySelector("h2").textContent = message;
      notices.replaceChildren(notice);
    }
  }

  root.addEventListener("teamload", (event) => {
    state = structuredClone(event.detail);
    render();
  });
  search.addEventListener("input", () => {
    state.query = search.value;
    state.page = 0;
    update();
  });
  find(".team-empty button").addEventListener("click", () => {
    state.query = "";
    update();
    search.focus();
  });
  pages.forEach((button, index) => {
    button.addEventListener("click", () => {
      state.page = index;
      update();
    });
  });
  find("[data-preview-card]").addEventListener("click", (event) => {
    event.preventDefault();
    guide.open = true;
    guide.querySelector("summary").focus();
  });
  guide.addEventListener("toggle", () => {
    if (guide.open === state.guide) return;
    state.guide = guide.open;
    update();
  });

  invite.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = contact.value;
    if (!name || state.roles[name]) return;
    state.roles[name] = invite.querySelector("select").value;
    if (invite.elements.demos.checked) state.demos.push(name);
    state.query = "";
    state.page = Math.floor(
      rows
        .filter((row) => state.roles[row.dataset.member])
        .findIndex((row) => row.dataset.member === name) / size,
    );
    invite.closest("dialog").close();
    update(name + " joined the demo team");
    if (find("[data-invite]").disabled) search.focus();
  });
  invite.closest("dialog").addEventListener("close", () => invite.reset());

  for (const row of rows) {
    const name = row.dataset.member;
    const role = row.querySelector("select");
    if (!role) continue;
    role.addEventListener("change", () => {
      state.roles[name] = role.value;
      update(name + " changed to " + role.value);
    });
    row.querySelector("[data-remove]").addEventListener("click", () => {
      row.querySelector("dialog").close();
      state.roles[name] = "";
      state.demos = state.demos.filter((member) => member !== name);
      update(name + " removed");
      search.focus();
    });
  }
})();
