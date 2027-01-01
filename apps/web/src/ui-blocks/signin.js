(() => {
  const root = document.currentScript.parentElement;
  const steps = [...root.querySelectorAll("form, .signin-done")];
  const fields = [root.querySelector("lu-password-field"), root.querySelector("lu-otp-field")];
  const samples = [...root.querySelectorAll("[data-sample]")].map((node) => node.textContent);
  const title = root.querySelector("h3");

  function show(step, invalid) {
    title.textContent = ["Sign in", "Verify your account", "Welcome back"][step];
    root.querySelector("header p").hidden = step === fields.length;
    steps.forEach((element, index) => {
      element.hidden = step !== index;
      if (index === fields.length) return;
      const error = invalid && step === index;
      element.querySelector('[role="alert"]').hidden = !error;
      fields[index].querySelector("input").setAttribute("aria-invalid", String(error));
    });
  }

  function update(step, invalid = false) {
    show(step, invalid);
    // Compare can reproduce the sample as it is typed. Never broadcast user-entered credentials.
    const value = fields[step]?.querySelector("input").value || "";
    const length = samples[step]?.startsWith(value) ? value.length : 0;
    root.dispatchEvent(
      new CustomEvent("signinchange", {
        bubbles: true,
        detail: { step, invalid, length },
      }),
    );
  }

  function clear() {
    fields[0].visible = false;
    fields[0].querySelector("input").value = "";
    fields[1].value = "";
  }

  root.addEventListener("signinload", ({ detail: { step, invalid, length } }) => {
    clear();
    if (step === 0) fields[0].querySelector("input").value = samples[0].slice(0, length);
    if (step === 1) fields[1].value = samples[1].slice(0, length);
    show(step, invalid);
  });

  function move(step) {
    clear();
    update(step);
    (fields[step]?.querySelector("input") ?? steps[step].querySelector("button")).focus();
  }

  fields.forEach((field, index) => {
    const input = field.querySelector("input");
    input.addEventListener("input", () => update(index));
    steps[index].addEventListener("submit", (event) => {
      event.preventDefault();
      if (input.value === samples[index]) {
        move(index + 1);
      } else {
        update(index, true);
        input.focus();
        input.select();
      }
    });
  });
  for (const button of root.querySelectorAll('button[data-variant="secondary"]')) {
    button.addEventListener("click", () => move(0));
  }
})();
