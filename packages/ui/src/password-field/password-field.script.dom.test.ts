// @vitest-environment happy-dom
// Password Field's client script (TASK-633): toggling visibility preserves input focus and
// caret/selection range, updates aria-pressed and localized labels, fires visiblechange, reverts
// to type="password" on form submit, resets to defaultVisible on form reset, and syncs
// data-invalid / data-disabled dynamically.
import { afterEach, describe, expect, it, vi } from "vitest";
import { PasswordFieldElement } from "./password-field.script.ts";

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.lang = "";
});

function mount(html: string): PasswordFieldElement {
  document.body.innerHTML = html;
  return document.body.querySelector("lu-password-field") as PasswordFieldElement;
}

describe("PasswordField client script", () => {
  it("toggles type, aria-pressed, aria-label, data-visible, and fires visiblechange", () => {
    const host = mount(`
      <lu-password-field>
        <input type="password" value="hunter2" aria-label="Password" />
        <button type="button" data-action="toggle" aria-pressed="false" aria-label="Show password"></button>
      </lu-password-field>
    `);
    const input = host.input!;
    const toggle = host.toggle!;
    const events: boolean[] = [];
    host.addEventListener("visiblechange", (event) => {
      events.push((event as CustomEvent<{ visible: boolean }>).detail.visible);
    });

    toggle.click();
    expect(input.type).toBe("text");
    expect(host.visible).toBe(true);
    expect(host.hasAttribute("data-visible")).toBe(true);
    expect(toggle.getAttribute("aria-pressed")).toBe("true");
    expect(toggle.getAttribute("aria-label")).toBe("Hide password");

    toggle.click();
    expect(input.type).toBe("password");
    expect(host.visible).toBe(false);
    expect(host.hasAttribute("data-visible")).toBe(false);
    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(toggle.getAttribute("aria-label")).toBe("Show password");
    expect(events).toEqual([true, false]);
  });

  it("preserves focus and selection range across toggle clicks", () => {
    const host = mount(`
      <lu-password-field>
        <input type="password" value="correcthorse" aria-label="Password" />
        <button type="button" data-action="toggle" aria-pressed="false" aria-label="Show password"></button>
      </lu-password-field>
    `);
    const input = host.input!;
    const toggle = host.toggle!;

    input.focus();
    input.setSelectionRange(2, 7);
    const down = new MouseEvent("mousedown", { bubbles: true, cancelable: true, button: 0 });
    toggle.dispatchEvent(down);
    expect(down.defaultPrevented).toBe(true);

    toggle.click();
    expect(input.type).toBe("text");
    expect(document.activeElement).toBe(input);
    expect(input.selectionStart).toBe(2);
    expect(input.selectionEnd).toBe(7);

    toggle.click();
    expect(input.type).toBe("password");
    expect(document.activeElement).toBe(input);
    expect(input.selectionStart).toBe(2);
    expect(input.selectionEnd).toBe(7);
  });

  it("uses localized labels from lang and respects custom show/hide labels", async () => {
    const host = mount(`
      <lu-password-field lang="fr">
        <input type="password" aria-label="Mot de passe" />
        <button type="button" data-action="toggle" aria-pressed="false"></button>
      </lu-password-field>
    `);
    await Promise.resolve();
    expect(host.toggle!.getAttribute("aria-label")).toBe("Afficher le mot de passe");
    host.toggle!.click();
    expect(host.toggle!.getAttribute("aria-label")).toBe("Masquer le mot de passe");

    const custom = mount(`
      <lu-password-field>
        <input type="password" aria-label="PIN" />
        <button type="button" data-action="toggle" aria-pressed="false" data-show-label="Reveal PIN" data-hide-label="Mask PIN"></button>
      </lu-password-field>
    `);
    await Promise.resolve();
    expect(custom.toggle!.getAttribute("aria-label")).toBe("Reveal PIN");
    custom.toggle!.click();
    expect(custom.toggle!.getAttribute("aria-label")).toBe("Mask PIN");
  });

  it('reverts to type="password" on form submit and restores default on reset', async () => {
    document.body.innerHTML = `
      <form>
        <lu-password-field>
          <input type="password" name="pw" value="secret" aria-label="Password" />
          <button type="button" data-action="toggle" aria-pressed="false" aria-label="Show password"></button>
        </lu-password-field>
        <button type="submit">Sign in</button>
      </form>
    `;
    const form = document.querySelector("form")!;
    const host = document.querySelector("lu-password-field") as PasswordFieldElement;
    await Promise.resolve();
    const onVisibleChange = vi.fn();
    host.addEventListener("visiblechange", onVisibleChange);

    host.toggle!.click();
    expect(host.input!.type).toBe("text");

    form.addEventListener("submit", (e) => e.preventDefault());
    form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    expect(host.input!.type).toBe("password");
    expect(host.visible).toBe(false);
    expect(host.toggle!.getAttribute("aria-pressed")).toBe("false");
    expect(onVisibleChange).toHaveBeenCalledTimes(2);

    host.toggle!.click();
    expect(host.input!.type).toBe("text");
    form.dispatchEvent(new Event("reset", { bubbles: true }));
    await Promise.resolve();
    expect(host.input!.type).toBe("password");
  });

  it("syncs data-invalid and data-disabled dynamically and disables the toggle", async () => {
    const host = mount(`
      <lu-password-field>
        <input type="password" aria-label="Password" />
        <button type="button" data-action="toggle" aria-pressed="false" aria-label="Show password"></button>
      </lu-password-field>
    `);
    await Promise.resolve();
    host.input!.setAttribute("aria-invalid", "true");
    await Promise.resolve();
    expect(host.hasAttribute("data-invalid")).toBe(true);

    host.input!.removeAttribute("aria-invalid");
    await Promise.resolve();
    expect(host.hasAttribute("data-invalid")).toBe(false);

    host.input!.disabled = true;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(true);
    expect(host.toggle!.disabled).toBe(true);

    host.input!.disabled = false;
    await Promise.resolve();
    expect(host.hasAttribute("data-disabled")).toBe(false);
    expect(host.toggle!.disabled).toBe(false);
  });
});
