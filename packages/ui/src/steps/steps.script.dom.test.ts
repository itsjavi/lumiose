// @vitest-environment happy-dom
// Steps' client script (TASK-650): auto-derived count, clicking triggers and Prev/Next,
// CompletedContent and stepcomplete event, linear mode blocking forward jumps while allowing Back
// and completed steps, horizontal/vertical/RTL/Home/End keyboard navigation skipping disabled
// triggers, nested Steps.Content and nested <lu-steps> isolation, progress-only aria-current on
// <li>, localized SR status updates without clobbering user children, and dynamic item mutations.
import { afterEach, describe, expect, it } from "vitest";
import { StepsElement, type StepsChangeDetail } from "./steps.script.ts";

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.dir = "";
  document.documentElement.lang = "";
});

async function mount(html: string): Promise<StepsElement> {
  document.body.innerHTML = html;
  await Promise.resolve();
  return document.body.querySelector("lu-steps") as StepsElement;
}

describe("Steps client script", () => {
  it("auto-derives count, handles trigger/Prev/Next clicks, updates SR status, and fires stepchange/stepcomplete", async () => {
    const host = await mount(`
      <lu-steps step="0" orientation="horizontal">
        <ol role="list" data-list>
          <li data-item data-index="0">
            <button type="button" data-trigger>
              <span data-indicator data-step="1" aria-hidden="true"></span>
              <span data-title>Account</span>
              <span data-sr-status hidden></span>
            </button>
            <span data-separator aria-hidden="true"></span>
          </li>
          <li data-item data-index="1">
            <button type="button" data-trigger>
              <span data-indicator data-step="2" aria-hidden="true"></span>
              <span data-title>Profile</span>
              <span data-sr-status hidden></span>
            </button>
            <span data-separator aria-hidden="true"></span>
          </li>
          <li data-item data-index="2">
            <button type="button" data-trigger>
              <span data-indicator data-step="3" aria-hidden="true"></span>
              <span data-title>Review</span>
              <span data-sr-status hidden></span>
            </button>
          </li>
        </ol>
        <div data-content data-index="0">Account panel</div>
        <div data-content data-index="1" hidden>Profile panel</div>
        <div data-content data-index="2" hidden>Review panel</div>
        <div data-completed-content hidden>Done!</div>
        <button type="button" data-prev></button>
        <button type="button" data-next></button>
      </lu-steps>
    `);

    const changes: number[] = [];
    let completedCount = 0;
    host.addEventListener("stepchange", (e) => {
      changes.push((e as CustomEvent<StepsChangeDetail>).detail.step);
    });
    host.addEventListener("stepcomplete", () => {
      completedCount++;
    });

    expect(host.count).toBe(3);
    expect(host.step).toBe(0);

    const prev = host.querySelector<HTMLButtonElement>("button[data-prev]")!;
    const next = host.querySelector<HTMLButtonElement>("button[data-next]")!;
    const triggers = [...host.querySelectorAll<HTMLButtonElement>("button[data-trigger]")];
    const contents = [...host.querySelectorAll<HTMLElement>("[data-content]")];
    const done = host.querySelector<HTMLElement>("[data-completed-content]")!;

    expect(prev.disabled).toBe(false);
    expect(prev.getAttribute("aria-disabled")).toBe("true");
    let clicks = 0;
    prev.addEventListener("click", () => clicks++);
    prev.click();
    expect(clicks).toBe(0);
    expect(prev.getAttribute("aria-label")).toBe("Previous");
    expect(next.disabled).toBe(false);
    expect(next.getAttribute("aria-label")).toBe("Next");
    expect(triggers[0]!.getAttribute("aria-current")).toBe("step");
    expect(contents[0]!.hidden).toBe(false);
    expect(contents[1]!.hidden).toBe(true);
    expect(done.hidden).toBe(true);

    // Jump directly to step 2 (non-linear)
    triggers[2]!.click();
    expect(host.step).toBe(2);
    expect(changes).toEqual([2]);
    expect(completedCount).toBe(0);
    expect(host.querySelector("[data-state]")).toBeNull();
    expect(triggers[0]!.hasAttribute("data-complete")).toBe(true);
    expect(triggers[0]!.hasAttribute("data-current")).toBe(false);
    expect(triggers[0]!.querySelector("[data-sr-status]")!.textContent).toBe(", Completed");
    expect(triggers[0]!.querySelector<HTMLElement>("[data-sr-status]")!.hidden).toBe(false);
    // User children inside Trigger are never clobbered.
    expect(triggers[0]!.querySelector("[data-title]")!.textContent).toBe("Account");
    expect(triggers[1]!.hasAttribute("data-complete")).toBe(true);
    expect(triggers[2]!.getAttribute("aria-current")).toBe("step");
    expect(contents[2]!.hidden).toBe(false);
    expect(prev.disabled).toBe(false);

    // Advance via Next to step === count (3): reveals CompletedContent and fires stepcomplete.
    next.click();
    expect(host.step).toBe(3);
    expect(host.hasAttribute("data-complete")).toBe(true);
    expect(changes).toEqual([2, 3]);
    expect(completedCount).toBe(1);
    expect(contents.every((c) => c.hidden)).toBe(true);
    expect(done.hidden).toBe(false);
    expect(next.disabled).toBe(false);
    expect(next.getAttribute("aria-disabled")).toBe("true");
    next.addEventListener("click", () => clicks++);
    next.click();
    expect(clicks).toBe(0);
    expect(triggers[2]!.hasAttribute("aria-current")).toBe(false);
    expect(triggers[2]!.querySelector("[data-sr-status]")!.textContent).toBe(", Completed");

    // Step back via Prev: leaves CompletedContent and clears step 2's Completed SR text.
    prev.click();
    expect(host.step).toBe(2);
    expect(done.hidden).toBe(true);
    expect(contents[2]!.hidden).toBe(false);
    expect(triggers[2]!.querySelector<HTMLElement>("[data-sr-status]")!.hidden).toBe(true);
    expect(triggers[2]!.querySelector("[data-sr-status]")!.textContent).toBe("");
  });

  it("enforces linear mode: blocks jumping forward while allowing completed steps and Next/Prev", async () => {
    const host = await mount(`
      <lu-steps step="1" linear>
        <ol role="list" data-list>
          <li data-item data-index="0"><button type="button" data-trigger>One</button></li>
          <li data-item data-index="1"><button type="button" data-trigger>Two</button></li>
          <li data-item data-index="2"><button type="button" data-trigger>Three</button></li>
        </ol>
        <button type="button" data-prev>Back</button>
        <button type="button" data-next>Next</button>
      </lu-steps>
    `);

    const triggers = [...host.querySelectorAll<HTMLButtonElement>("button[data-trigger]")];
    const next = host.querySelector<HTMLButtonElement>("button[data-next]")!;

    expect(triggers[0]!.disabled).toBe(false);
    expect(triggers[1]!.disabled).toBe(false);
    expect(triggers[2]!.disabled).toBe(true);

    // Trying to click step 2 is blocked.
    triggers[2]!.click();
    expect(host.step).toBe(1);

    // Going back to completed step 0 is allowed.
    triggers[0]!.click();
    expect(host.step).toBe(0);
    expect(triggers[1]!.disabled).toBe(true);
    expect(triggers[2]!.disabled).toBe(true);

    // Next advances sequentially and unlocks step 1.
    next.click();
    expect(host.step).toBe(1);
    expect(triggers[1]!.disabled).toBe(false);
    expect(triggers[2]!.disabled).toBe(true);
  });

  it("handles orientation- and RTL-aware arrow, Home, and End keyboard navigation across enabled triggers", async () => {
    const host = await mount(`
      <lu-steps step="1" linear orientation="horizontal">
        <ol role="list" data-list>
          <li data-item data-index="0"><button type="button" data-trigger>One</button></li>
          <li data-item data-index="1"><button type="button" data-trigger>Two</button></li>
          <li data-item data-index="2"><button type="button" data-trigger>Three</button></li>
        </ol>
      </lu-steps>
    `);

    const triggers = [...host.querySelectorAll<HTMLButtonElement>("button[data-trigger]")];
    // Step 2 is disabled in linear mode; focus must only cycle between enabled steps 0 and 1.
    triggers[0]!.focus();
    triggers[0]!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(triggers[1]);
    triggers[1]!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(triggers[0]);

    // Turn off linear so all 3 are enabled, then check Home/End and RTL reversal.
    host.linear = false;
    triggers[0]!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "End", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(triggers[2]);
    triggers[2]!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Home", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(triggers[0]);

    // RTL: ArrowLeft moves forward (0 -> 1), ArrowRight moves backward (1 -> 0).
    host.setAttribute("dir", "rtl");
    host.style.direction = "rtl";
    host.list!.style.direction = "rtl";
    triggers[0]!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(triggers[1]);
    triggers[1]!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(triggers[0]);

    // Vertical orientation: ArrowDown / ArrowUp move focus.
    host.orientation = "vertical";
    triggers[0]!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(triggers[1]);
    triggers[1]!.dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true }),
    );
    expect(document.activeElement).toBe(triggers[0]);
  });

  it("supports nested Steps.Content inside Steps.Item and isolates nested <lu-steps>", async () => {
    const outer = await mount(`
      <lu-steps step="0" orientation="vertical">
        <ol role="list" data-list>
          <li data-item data-index="0">
            <button type="button" data-trigger>Outer 1</button>
            <div data-content>
              <lu-steps step="1" data-testid="inner">
                <ol role="list" data-list>
                  <li data-item data-index="0"><button type="button" data-trigger>Inner 1</button></li>
                  <li data-item data-index="1"><button type="button" data-trigger>Inner 2</button></li>
                </ol>
                <div data-content data-index="0">Inner panel 1</div>
                <div data-content data-index="1">Inner panel 2</div>
              </lu-steps>
            </div>
          </li>
          <li data-item data-index="1">
            <button type="button" data-trigger>Outer 2</button>
            <div data-content>Outer panel 2</div>
          </li>
        </ol>
      </lu-steps>
    `);

    const inner = outer.querySelector('[data-testid="inner"]') as StepsElement;
    expect(outer.count).toBe(2);
    expect(inner.count).toBe(2);
    expect(outer.step).toBe(0);
    expect(inner.step).toBe(1);

    // Clicking an inner trigger changes only the inner stepper, not outer.
    inner.querySelector<HTMLButtonElement>("button[data-trigger]")!.click();
    expect(inner.step).toBe(0);
    expect(outer.step).toBe(0);

    // Clicking Outer 2 switches outer panels cleanly without touching inner state.
    const outerTriggers = outer.items.map((item) =>
      item.querySelector<HTMLButtonElement>("button[data-trigger]")!,
    );
    outerTriggers[1]!.click();
    expect(outer.step).toBe(1);
    expect(outer.contents[0]!.hidden).toBe(true);
    expect(outer.contents[1]!.hidden).toBe(false);
    expect(inner.step).toBe(0);
  });

  it("manages aria-current and localized SR status on progress-only items and updates on dynamic item additions", async () => {
    const host = await mount(`
      <lu-steps step="1" lang="es">
        <ol role="list" data-list>
          <li data-item>
            <span data-indicator aria-hidden="true"></span>
            <span data-title>Inicio</span>
          </li>
          <li data-item>
            <span data-indicator aria-hidden="true"></span>
            <span data-title>Pago</span>
          </li>
        </ol>
      </lu-steps>
    `);

    expect(host.count).toBe(2);
    expect(host.items[0]!.hasAttribute("aria-current")).toBe(false);
    expect(host.items[0]!.querySelector("[data-sr-status]")!.textContent).toBe(", Completado");
    expect(host.items[0]!.querySelector("[data-indicator]")!.getAttribute("data-step")).toBe("1");
    expect(host.items[1]!.getAttribute("aria-current")).toBe("step");

    // Dynamically appending a third item updates auto-derived count via MutationObserver.
    const li = document.createElement("li");
    li.setAttribute("data-item", "");
    li.innerHTML = `<span data-indicator aria-hidden="true"></span><span data-title>Confirmar</span>`;
    host.list!.append(li);
    await Promise.resolve();
    expect(host.count).toBe(3);
    expect(li.hasAttribute("data-incomplete")).toBe(true);
    expect(li.querySelector("[data-indicator]")!.getAttribute("data-step")).toBe("3");
  });
});
