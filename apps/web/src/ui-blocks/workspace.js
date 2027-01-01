(() => {
  const root = document.currentScript.parentElement;
  const find = (selector) => root.querySelector(selector);
  const all = (selector) => root.querySelectorAll(selector);
  const rows = [...all("[data-record]")];
  const commands = [...all("[data-jump-to]")];
  const search = find('[type="search"]');
  const drawer = find('[data-drawer="details"]');
  const panel = find(".ws-side:has(form)");
  const date = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const defaults = { view: "All releases", status: "All statuses", query: "" };
  let editing = 0;
  let state = {
    ...defaults,
    records: rows.map((row) => JSON.parse(row.dataset.record)),
    selected: 0,
    drafts: {},
  };

  function showDetails(message = "") {
    const record = state.records[state.selected];
    const draft = state.drafts[state.selected];
    for (const form of all(".ws-form")) {
      form.querySelector("[data-cover]").dataset.cover = record.art;
      form.querySelector(".ws-selected").textContent = record.title;
      form.querySelector(".ws-artist").textContent = record.artist;
      if (editing !== state.selected || (!draft && form.querySelector("[aria-invalid=true]")))
        form.reset();
      for (const control of form.querySelectorAll("input, select, textarea")) {
        const value = (draft ?? record)[control.name];
        if (control.value !== value) control.value = value;
      }
      form.querySelector(".ws-message").textContent = draft ? "Unsaved changes" : message;
    }
    editing = state.selected;
  }

  function render(message) {
    const { view, query, status, records } = state;
    search.value = query;
    find("[data-current-view]").textContent = view;
    find("[data-heading]").textContent = view === defaults.view ? "Releases" : view;
    find("[data-filter-label]").textContent = status;
    find('[aria-haspopup="menu"]').setAttribute("aria-label", "Filter by status, " + status);
    for (const button of all(".ws-nav [data-view]")) {
      if (button.dataset.view === view) button.setAttribute("aria-current", "page");
      else button.removeAttribute("aria-current");
    }
    for (const option of all("[data-status]")) {
      option.setAttribute("aria-checked", String(option.dataset.status === status));
    }

    const term = query.trim().toLowerCase();
    let count = 0;
    rows.forEach((row, index) => {
      const record = records[index];
      row.hidden =
        (view !== defaults.view && view !== record.project && view !== record.artist) ||
        (status !== defaults.status && status !== record.status) ||
        !(record.title + " " + record.artist).toLowerCase().includes(term);
      if (!row.hidden) count++;
      row.querySelector(".ws-title").textContent = record.title;
      commands[index].querySelector(".ws-title").textContent = record.title;
      const time = row.querySelector("time");
      time.dateTime = record.date;
      time.textContent = date.format(new Date(record.date));
      const badge = row.querySelector(".lu-badge");
      badge.textContent = record.status;
      if (record.status === "Scheduled") badge.removeAttribute("data-variant");
      else badge.dataset.variant = record.status === "Draft" ? "outline" : "secondary";
    });
    find("[data-total]").textContent = count;
    find(".ws-empty").hidden = count > 0;
    find(".lu-table").hidden = count === 0;
    if (count && rows[state.selected].hidden) state.selected = rows.findIndex((row) => !row.hidden);
    rows.forEach((row, index) => {
      const selected = index === state.selected;
      row.toggleAttribute("data-selected", selected);
      row.querySelector("button").setAttribute("aria-pressed", String(selected));
    });
    showDetails(message);
  }

  // A host can save or restore the catalogue without transferring focus or opening panels.
  function publish() {
    root.dispatchEvent(new CustomEvent("workspacechange", { bubbles: true, detail: state }));
  }
  root.addEventListener("workspaceload", (event) => {
    state = structuredClone(event.detail);
    render();
  });

  function filter(changes) {
    Object.assign(state, changes);
    render();
    find("[data-viewport]").scrollTop = 0;
    publish();
  }

  root.addEventListener("input", (event) => {
    const control = event.target;
    if (control === search) filter({ query: search.value });
    if (!control.closest(".ws-form")) return;
    const values = Object.fromEntries(new FormData(control.form));
    const record = state.records[state.selected];
    if (Object.keys(values).some((key) => values[key] !== record[key])) {
      state.drafts[state.selected] = values;
    } else {
      delete state.drafts[state.selected];
    }
    showDetails();
    publish();
  });

  root.addEventListener("submit", (event) => {
    event.preventDefault();
    const changes = Object.fromEntries(new FormData(event.target));
    changes.title = changes.title.trim();
    Object.assign(state.records[state.selected], changes);
    delete state.drafts[state.selected];
    render("Changes saved");
    publish();
    drawer.close();
  });

  function select(index) {
    state.selected = index;
    render();
    publish();
    if (find('[data-open="details"]').getClientRects().length) drawer.showModal();
    else find("lu-splitter").expandPanel(panel);
  }

  root.addEventListener("click", (event) => {
    const target = event.target;
    const link = target.closest("[data-view]");
    const row = target.closest("[data-record]");
    const status = target.closest("[data-status]");
    const command = target.closest("[data-jump-to]");
    if (link) {
      filter({ ...defaults, view: link.dataset.view });
      link.closest("dialog")?.close();
    } else if (status) {
      filter({ status: status.dataset.status });
    } else if (row) {
      row.querySelector("button").focus({ preventScroll: true });
      select(rows.indexOf(row));
    } else if (command) {
      Object.assign(state, defaults);
      select(commands.indexOf(command));
      rows[state.selected].scrollIntoView({ block: "nearest" });
    } else if (target.closest("[data-clear], [data-reset]")) {
      filter(target.closest("[data-reset]") ? defaults : { query: "" });
      search.focus();
    } else if (target.closest("[data-cancel]")) {
      delete state.drafts[state.selected];
      showDetails("Changes discarded");
      publish();
      drawer.close();
    }
  });

  root.addEventListener("keydown", (event) => {
    if (
      (event.metaKey || event.ctrlKey) &&
      event.key.toLowerCase() === "k" &&
      !event.target.closest("dialog")
    ) {
      event.preventDefault();
      find("[data-jump]").click();
    }
  });

  // A modal must not trap focus when the full-size panels reappear.
  new ResizeObserver(() => {
    if (find(".ws-toggle").getClientRects().length) {
      for (const dialog of all("dialog[open]")) {
        dialog.close();
        find('[data-toggle="' + dialog.dataset.drawer + '"]').focus();
      }
    }
  }).observe(root);
})();
