(() => {
  const root = document.currentScript.parentElement;
  const releases = JSON.parse(root.dataset.report);
  const end = root.querySelector("input[type=date]");
  const release = root.querySelector("select");
  const period = root.querySelector("lu-toggle-group");
  const tabs = root.querySelector("lu-tabs");
  const format = new Intl.NumberFormat("en-US").format;

  function render() {
    const invalid = !end.validity.valid;
    root.querySelector("[role=alert]").hidden = !invalid;
    root.querySelector(".report-results").hidden = invalid;
    end.setAttribute("aria-invalid", String(invalid));
    if (invalid) return;

    const last = end.valueAsDate.getUTCDate();
    const start = last - Number(period.value[0]);
    const rows = root.querySelectorAll("tbody tr");
    tabs.querySelectorAll("[data-metric]").forEach((panel, column) => {
      const metric = panel.dataset.metric;
      const days = Array(last - start).fill(0);
      releases.forEach((item, index) => {
        const counts = item[metric].slice(start, last);
        const row = rows[index];
        row.cells[column + 1].textContent = format(counts.reduce((sum, n) => sum + n, 0));
        row.toggleAttribute("data-selected", release.value === item.name);
        if (release.value === "all" || release.value === item.name) {
          counts.forEach((count, i) => (days[i] += count));
        }
      });
      const peak = Math.max(...days);
      panel.querySelector("[data-total]").textContent = format(days.reduce((sum, n) => sum + n, 0));
      panel.querySelector("[data-peak]").textContent =
        `Dec ${start + 1 + days.indexOf(peak)} · ${format(peak)} ${metric}`;
      panel.querySelectorAll("[role=listitem]").forEach((bar, i) => {
        bar.hidden = i >= days.length;
        if (bar.hidden) return;
        bar.style.blockSize = `${(100 * days[i]) / peak}%`;
        bar.title = `Dec ${start + 1 + i}: ${format(days[i])}`;
        bar.setAttribute("aria-label", bar.title);
      });
      const axis = panel.querySelector(".report-axis");
      axis.firstElementChild.textContent = `Dec ${start + 1}`;
      axis.lastElementChild.textContent = `Dec ${last}`;
    });
  }

  let length = "14";
  function change() {
    length = period.value[0] ?? length;
    if (!period.value.length) period.value = [length];
    render();
    root.dispatchEvent(
      new CustomEvent("analyticschange", {
        bubbles: true,
        detail: { end: end.value, release: release.value, length, metric: tabs.value },
      }),
    );
  }
  period.addEventListener("valuechange", change);
  tabs.addEventListener("valuechange", change);
  end.addEventListener("input", change);
  release.addEventListener("change", change);
  root.addEventListener("analyticsload", ({ detail }) => {
    end.value = detail.end;
    release.value = detail.release;
    length = detail.length;
    period.value = [length];
    tabs.value = detail.metric;
    render();
  });
})();
