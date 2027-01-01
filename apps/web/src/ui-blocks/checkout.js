(() => {
  const root = document.currentScript.parentElement;
  const find = (selector) => root.querySelector(selector);
  const steps = find("lu-steps");
  const copies = find("lu-number-field");
  const address = find("lu-combobox");
  const input = find("[role=combobox]");
  const shipping = find("select");
  const error = find("[role=alert]");
  const saved = [...root.querySelectorAll("[role=option]")].map((item) => item.textContent);
  const money = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format;
  const validQuantity = () => copies.input.validity.valid && Number.isInteger(copies.value);

  function render(message = "") {
    const review = steps.step === 1;
    const valid = validQuantity();
    const subtotal = copies.value * 24;
    const cost = Number(shipping.value);
    copies.hidden = review;
    find("[data-copies]").hidden = !review;
    find("[data-copies]").textContent = copies.value === 1 ? "1 copy" : `${copies.value} copies`;
    find("[data-subtotal]").textContent = valid ? money(subtotal) : "—";
    find("[data-shipping]").textContent = money(cost);
    find("[data-total]").textContent = valid ? money(subtotal + cost) : "—";
    find("[data-address]").textContent = address.value;
    find("[data-speed]").textContent = shipping.selectedOptions[0].textContent;
    find("[data-review]").hidden = review;
    find("[data-review-actions]").hidden = !review;
    error.hidden = !message;
    error.textContent = message;
    copies.input.setAttribute("aria-invalid", String(!!message && !valid));
    input.setAttribute("aria-invalid", String(!!message && valid));
  }

  function change(message = "") {
    render(message);
    root.dispatchEvent(
      new CustomEvent("checkoutchange", {
        bubbles: true,
        detail: {
          quantity: copies.value,
          address: address.value,
          rate: shipping.value,
          step: steps.step,
          message,
        },
      }),
    );
  }
  root.addEventListener("input", () => change());
  find("[data-review]").addEventListener("click", () => {
    if (!validQuantity()) {
      change("Enter a whole number from 1 to 5.");
      copies.input.focus();
    } else if (!saved.includes(address.value)) {
      change("Choose a saved address from the list.");
      input.focus();
    } else {
      steps.step = 1;
      change();
      find("h3").focus();
    }
  });
  find("[data-edit]").addEventListener("click", () => {
    steps.step = 0;
    change();
    copies.input.focus();
  });
  root.addEventListener("checkoutload", ({ detail }) => {
    copies.value = detail.quantity;
    address.value = detail.address;
    shipping.value = detail.rate;
    steps.step = detail.step;
    render(detail.message);
  });
})();
