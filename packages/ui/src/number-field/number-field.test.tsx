// Server HTML of Number Field (TASK-375) and its number parsing: a native number input without
// `format`, a formatted spinbutton and a hidden input with it, the buttons disabled at the ends of
// the range, and Field's wiring.
import { readFileSync } from "node:fs";
import { renderToString } from "lumiose";
import { describe, expect, it } from "vitest";
import { Field } from "../field/field.tsx";
import { attrs } from "../test/html.ts";
import { formatNumber, formatter, parseNumber } from "./format.ts";
import { NumberField } from "./number-field.tsx";

const inputs = (html: string) =>
  [...html.matchAll(/<input\b([^>]*)>/g)].map((m) => attrs(`<input${m[1]}>`, "input"));
const buttons = (html: string) =>
  [...html.matchAll(/<button\b([^>]*)>/g)].map((m) => attrs(`<button${m[1]}>`, "button"));

/** The native input of a Number Field with `min`. */
const minInput = async (min?: number) =>
  attrs(
    await renderToString(() => (
      <NumberField.Root min={min}>
        <NumberField.Input aria-label="Value" />
      </NumberField.Root>
    )),
    "input",
    (a) => a.type === "number",
  );

describe("NumberField on the server", () => {
  it("renders a native number input with its range, and buttons disabled at the ends", async () => {
    const html = await renderToString(() => (
      <NumberField.Root name="quantity" defaultValue={99} min={1} max={99} largeStep={5}>
        <NumberField.Group>
          <NumberField.Decrement>−</NumberField.Decrement>
          <NumberField.Input aria-label="Quantity" />
          <NumberField.Increment>+</NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
    ));
    const root = attrs(html, "lu-number-field");
    expect(root).toMatchObject({ min: "1", max: "99", "large-step": "5" });
    const [hidden, input] = inputs(html);
    expect(hidden).toEqual({ type: "hidden" });
    expect(input).toEqual({
      autocomplete: "off",
      spellcheck: "false",
      "aria-label": "Quantity",
      min: "1",
      max: "99",
      type: "number",
      // No negative number: the decimal keyboard (M36).
      inputmode: "decimal",
      id: `${root.id}-input`,
      name: "quantity",
      value: "99",
    });
    const [down, up] = buttons(html);
    expect(down).toEqual({
      type: "button",
      tabindex: "-1",
      "aria-label": "Decrease",
      "data-action": "decrement",
      "aria-controls": input!.id,
    });
    expect(up).toMatchObject({ "data-action": "increment", disabled: "" });
  });

  it("formats with Intl: a text spinbutton, and the number in a hidden input", async () => {
    const html = await renderToString(() => (
      <NumberField.Root
        id="price"
        name="price"
        defaultValue={1234.5}
        min={0}
        format={{ style: "currency", currency: "EUR" }}
        locale="de-DE"
        allowWheelScrub
      >
        <NumberField.ScrubArea direction="vertical" pixelSensitivity={4}>
          <label for="price">Price</label>
        </NumberField.ScrubArea>
        <NumberField.Input />
      </NumberField.Root>
    ));
    expect(attrs(html, "lu-number-field")).toMatchObject({
      format: "{&quot;style&quot;:&quot;currency&quot;,&quot;currency&quot;:&quot;EUR&quot;}",
      locale: "de-DE",
      "allow-wheel-scrub": "",
    });
    const [hidden, input] = inputs(html);
    expect(hidden).toEqual({ type: "hidden", value: "1234.5" });
    expect(input).toMatchObject({
      role: "spinbutton",
      "aria-valuenow": "1234.5",
      "aria-valuemin": "0",
      "aria-valuetext": "1.234,50\u00a0€",
      type: "text",
      id: "price",
      name: "price",
      value: "1.234,50\u00a0€",
    });
    expect(input).not.toHaveProperty("min");
    expect(attrs(html, "span")).toEqual({
      "data-scrub": "",
      "data-direction": "vertical",
      "data-pixel-sensitivity": "4",
    });
  });

  it("renders a visually hidden number input for constraint validation with format and allowOutOfRange", async () => {
    const html = await renderToString(() => (
      <NumberField.Root
        name="budget"
        defaultValue={50}
        min={0}
        max={100}
        format={{ style: "currency", currency: "USD" }}
        locale="en-US"
        allowOutOfRange
        required
      >
        <NumberField.Input aria-label="Budget" />
      </NumberField.Root>
    ));
    const [proxy, input] = inputs(html);
    expect(proxy).toEqual({
      type: "number",
      "data-value-input": "",
      tabindex: "-1",
      "aria-hidden": "true",
      min: "0",
      max: "100",
      step: "any",
      value: "50",
    });
    expect(proxy).not.toHaveProperty("name");
    expect(proxy).not.toHaveProperty("required");
    expect(input).toMatchObject({
      type: "text",
      role: "spinbutton",
      name: "budget",
      required: "",
      value: "$50.00",
    });
  });

  it("shows a keyboard with a minus sign where negative numbers are allowed (TASK-440, M36)", async () => {
    expect((await minInput()).inputmode).toBe("text");
    expect((await minInput(-10)).inputmode).toBe("text");
    expect((await minInput(0)).inputmode).toBe("decimal");
  });

  it("takes the field's id, name, description and state", async () => {
    const html = await renderToString(() => (
      <Field.Root name="age" invalid>
        <Field.Label>Age</Field.Label>
        <Field.Description>In years.</Field.Description>
        <NumberField.Root required readOnly>
          <NumberField.Input />
          <NumberField.Increment />
        </NumberField.Root>
      </Field.Root>
    ));
    const field = attrs(html, "lu-field");
    expect(inputs(html)[1]).toMatchObject({
      id: `${field.id}-control`,
      name: "age",
      "aria-describedby": `${field.id}-description ${field.id}-error`,
      "aria-invalid": "true",
      required: "",
      readonly: "",
    });
    expect(attrs(html, "label")).toMatchObject({ for: `${field.id}-control` });
    expect(buttons(html)[0]).toMatchObject({ disabled: "" });
  });

  it("reflects icons and buttons props as independent data attributes without leaking raw attributes", async () => {
    const defaults = attrs(
      await renderToString(() => (
        <NumberField.Root>
          <NumberField.Input aria-label="Default" />
        </NumberField.Root>
      )),
      "lu-number-field",
    );
    expect(defaults).toMatchObject({ "data-icons": "plus-minus", "data-buttons": "split" });
    expect(defaults).not.toHaveProperty("icons");
    expect(defaults).not.toHaveProperty("buttons");

    const chevronsSplit = attrs(
      await renderToString(() => (
        <NumberField.Root icons="chevrons">
          <NumberField.Input aria-label="Chevrons split" />
        </NumberField.Root>
      )),
      "lu-number-field",
    );
    expect(chevronsSplit).toMatchObject({ "data-icons": "chevrons", "data-buttons": "split" });
    expect(chevronsSplit).not.toHaveProperty("icons");

    const stackedEndPlusMinus = attrs(
      await renderToString(() => (
        <NumberField.Root buttons="stacked-end">
          <NumberField.Input aria-label="Stacked end" />
        </NumberField.Root>
      )),
      "lu-number-field",
    );
    expect(stackedEndPlusMinus).toMatchObject({
      "data-icons": "plus-minus",
      "data-buttons": "stacked-end",
    });
    expect(stackedEndPlusMinus).not.toHaveProperty("buttons");

    const stackedStartChevrons = attrs(
      await renderToString(() => (
        <NumberField.Root icons="chevrons" buttons="stacked-start">
          <NumberField.Input aria-label="Stacked start chevrons" />
        </NumberField.Root>
      )),
      "lu-number-field",
    );
    expect(stackedStartChevrons).toMatchObject({
      "data-icons": "chevrons",
      "data-buttons": "stacked-start",
    });
  });
});

describe("NumberField CSS options", () => {
  const coreCss = readFileSync(new URL("./number-field.css", import.meta.url), "utf8");
  const themeCss = readFileSync(new URL("../themes/default.css", import.meta.url), "utf8");

  it("lays out stacked-end and stacked-start in lu.core with Increment above Decrement", () => {
    expect(coreCss).toContain('[data-buttons="stacked-end"]');
    expect(coreCss).toContain('[data-buttons="stacked-start"]');
    expect(coreCss).toContain("display: inline-grid;");
    expect(coreCss).toContain("grid-template-rows: 1fr 1fr;");
    expect(coreCss).toMatch(
      /\[data-buttons="stacked-end"\] > \[data-group\] > \[data-action="increment"\]\s*\{[^}]*grid-column:\s*2;[^}]*grid-row:\s*1;/,
    );
    expect(coreCss).toMatch(
      /\[data-buttons="stacked-end"\] > \[data-group\] > \[data-action="decrement"\]\s*\{[^}]*grid-column:\s*2;[^}]*grid-row:\s*2;/,
    );
    expect(coreCss).toMatch(
      /\[data-buttons="stacked-start"\] > \[data-group\] > \[data-action="increment"\]\s*\{[^}]*grid-column:\s*1;[^}]*grid-row:\s*1;/,
    );
    expect(coreCss).toMatch(
      /\[data-buttons="stacked-start"\] > \[data-group\] > \[data-action="decrement"\]\s*\{[^}]*grid-column:\s*1;[^}]*grid-row:\s*2;/,
    );
  });

  it("styles chevrons and stacked button placement independently in the default theme", () => {
    expect(themeCss).toMatch(
      /\.lu-number-field\[data-icons="chevrons"\] :where\(\[data-action="decrement"\]:empty\)::before\s*\{[^}]*--lu-icon-chevron-down/,
    );
    expect(themeCss).toMatch(
      /\.lu-number-field\[data-icons="chevrons"\] :where\(\[data-action="increment"\]:empty\)::before\s*\{[^}]*--lu-icon-chevron-down[^}]*rotate:\s*180deg;/,
    );
    expect(themeCss.replace(/\s+/g, " ")).toContain(
      '.lu-number-field:is([data-buttons="stacked-end"], [data-buttons="stacked-start"]) > :where([data-group])',
    );
    expect(themeCss).toContain('.lu-number-field[data-buttons="stacked-end"]');
    expect(themeCss).toContain('.lu-number-field[data-buttons="stacked-start"]');
  });
});

describe("parseNumber", () => {
  const en = formatter(undefined, "en-US");
  const de = formatter({ style: "currency", currency: "EUR" }, "de-DE");
  const percent = formatter({ style: "percent" }, "en-US");
  const arabic = formatter(undefined, "ar-EG");

  it("reads what the format writes, and plain numbers", () => {
    expect(parseNumber(formatNumber(1234.5, en), en)).toBe(1234.5);
    expect(parseNumber(formatNumber(-1234.5, de), de)).toBe(-1234.5);
    expect(parseNumber("1.234,5", de)).toBe(1234.5);
    expect(parseNumber("12,5 €", de)).toBe(12.5);
    expect(parseNumber("50 %", percent)).toBe(0.5);
    expect(parseNumber(formatNumber(42.5, arabic), arabic)).toBe(42.5);
    expect(parseNumber("(3)", en)).toBe(-3);
  });

  it("reads digits of any script: full-width, Arabic-Indic, Devanagari (TASK-440, M34)", () => {
    expect(parseNumber("１２３４.５", en)).toBe(1234.5);
    expect(parseNumber("١٢٣", en)).toBe(123);
    expect(parseNumber("४२", de)).toBe(42);
  });

  it("reads nothing as null and no digits as NaN", () => {
    expect(parseNumber("  ", en)).toBeNull();
    expect(parseNumber("abc", en)).toBeNaN();
  });

  it("handles dot decimals in comma locales, space-grouped commas, hyphenated units, and scientific notation", () => {
    const fr = formatter(undefined, "fr-FR");
    const pl = formatter(undefined, "pl-PL");
    const usdName = formatter(
      { style: "currency", currency: "USD", currencyDisplay: "name" },
      "de-DE",
    );
    expect(parseNumber("1.5", fr)).toBe(1.5);
    expect(parseNumber("1.5", pl)).toBe(1.5);
    expect(parseNumber("1.5", arabic)).toBe(1.5);
    expect(parseNumber("1 234,5", en)).toBe(1234.5);
    expect(parseNumber("1,234", en)).toBe(1234);
    expect(parseNumber("1.234", de)).toBe(1234);
    expect(parseNumber("5,00 US-Dollar", usdName)).toBe(5);
    expect(parseNumber("-5,00 US-Dollar", usdName)).toBe(-5);
    expect(parseNumber("5 fluid-ounces", en)).toBe(5);
    expect(parseNumber("1.5E3", en)).toBe(1500);
    expect(parseNumber("1.5e-3", en)).toBe(0.0015);
    expect(parseNumber("-1.5e-3", en)).toBe(-0.0015);
    expect(parseNumber("5 EUR", en)).toBe(5);
  });
});

describe("NumberField no-JS refill", () => {
  it("parses formatted text submitted without JavaScript and keeps canonical hidden values", async () => {
    const { Form } = await import("../form/form.tsx");
    const formatted = await renderToString(() => (
      <Form values={{ price: "$1,234.50" }}>
        <NumberField.Root
          name="price"
          locale="en-US"
          format={{ style: "currency", currency: "USD" }}
        >
          <NumberField.Input />
        </NumberField.Root>
      </Form>
    ));
    expect(inputs(formatted)[0]).toMatchObject({ type: "hidden", value: "1234.5" });

    const percentNoJs = await renderToString(() => (
      <Form values={{ rate: "25%" }}>
        <NumberField.Root name="rate" locale="en-US" format={{ style: "percent" }}>
          <NumberField.Input />
        </NumberField.Root>
      </Form>
    ));
    expect(inputs(percentNoJs)[0]).toMatchObject({ type: "hidden", value: "0.25" });

    const percentWithJs = await renderToString(() => (
      <Form values={{ rate: "0.25" }}>
        <NumberField.Root name="rate" locale="en-US" format={{ style: "percent" }}>
          <NumberField.Input />
        </NumberField.Root>
      </Form>
    ));
    expect(inputs(percentWithJs)[0]).toMatchObject({ type: "hidden", value: "0.25" });
  });
});
