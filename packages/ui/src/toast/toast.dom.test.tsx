// @vitest-environment happy-dom
// Toast in the browser build: a toast added from a payload as it arrived passes only the
// allowlisted `actionProps` to its action button (TASK-470).
import { render } from "lumiose/dom";
import { afterEach, expect, it } from "vitest";
import type { ToastViewportElement } from "./toast.script.ts";
import { Toast } from "./toast.tsx";

let dispose: (() => void) | undefined;

afterEach(() => {
  dispose?.();
  document.body.innerHTML = "";
});

it("drops actionProps keys outside the allowlist, innerHTML among them", () => {
  const clicks: string[] = [];
  const actionProps = {
    ...JSON.parse(
      '{"children":"Undo","class":"lu-button","aria-label":"Undo the move","type":"submit",' +
        '"formaction":"/delete","style":"position:fixed","id":"pwn","innerHTML":"<img src=x id=img>"}',
    ),
    onClick: () => clicks.push("undo"),
  };
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Toast.Root toast={{ title: "Moved", actionProps }}>
        <Toast.Action />
      </Toast.Root>
    ),
    container,
  );
  const button = container.querySelector("button")!;
  expect(button.getAttributeNames().sort()).toEqual(["aria-label", "class", "type"]);
  expect(button.type).toBe("button");
  expect(button.innerHTML).toBe("Undo");
  expect(container.querySelector("#img")).toBeNull();
  button.click();
  expect(clicks).toEqual(["undo"]);
});

function shown(manager: ReturnType<typeof Toast.createToastManager>) {
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Toast.Provider toastManager={manager}>
        <Toast.Viewport>
          {manager.toasts().map((toast) => (
            <Toast.Root toast={toast}>
              <Toast.Title />
            </Toast.Root>
          ))}
        </Toast.Viewport>
      </Toast.Provider>
    ),
    container,
  );
}

const later = (ms = 20) => new Promise((resolve) => setTimeout(resolve, ms));

it("keeps a toast added again with the id of one that is closing", async () => {
  const manager = Toast.createToastManager();
  shown(manager);
  manager.add({ id: "upload", title: "Uploading" });
  await later();
  manager.close("upload");
  await Promise.resolve();
  await Promise.resolve();
  manager.add({ id: "upload", title: "Uploaded" });
  await later(50);
  expect(manager.toasts().map(({ title, transitionStatus }) => [title, transitionStatus])).toEqual([
    ["Uploaded", undefined],
  ]);
});

it("does not take transitionStatus from a toast object passed as options (Base UI #6433)", async () => {
  const manager = Toast.createToastManager();
  shown(manager);
  manager.add({ id: "a", title: "A" });
  await later();
  manager.close("a");
  const closing = manager.toasts()[0]!;
  expect(closing.transitionStatus).toBe("ending");
  manager.add({ ...closing, id: "b" });
  expect(manager.toasts().find(({ id }) => id === "b")?.transitionStatus).toBeUndefined();
});

it("keeps a toast open when an on:close cancels, and closes it on a later close (TASK-652)", async () => {
  await import("./toast.script.ts");
  let veto = true;
  const closes: boolean[] = [];
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Toast.Viewport>
        <Toast.Root
          toast={{ title: "Saved", timeout: 0 }}
          on:close={(event) => {
            closes.push(veto);
            if (veto) event.preventDefault();
          }}
        >
          <Toast.Title />
        </Toast.Root>
      </Toast.Viewport>
    ),
    container,
  );
  const viewport = container.querySelector<ToastViewportElement>("lu-toast-viewport")!;
  const toast = viewport.querySelector<HTMLElement>("[role=status]")!;
  viewport.close(toast);
  expect(toast.hasAttribute("data-ending-style")).toBe(false);
  veto = false;
  viewport.close(toast);
  expect(closes).toEqual([true, false]);
  expect(toast.hasAttribute("data-ending-style")).toBe(true);
  await later();
  expect(toast.isConnected).toBe(false);
});

it("keeps a managed toast open when its on:close cancels (TASK-652)", async () => {
  await import("./toast.script.ts");
  const manager = Toast.createToastManager();
  manager.add({ id: "kept", title: "Kept", timeout: 0 });
  let veto = true;
  const container = document.body.appendChild(document.createElement("div"));
  dispose = render(
    () => (
      <Toast.Provider toastManager={manager}>
        <Toast.Viewport>
          {manager.toasts().map((toast) => (
            <Toast.Root toast={toast} on:close={(event) => veto && event.preventDefault()}>
              <Toast.Title />
            </Toast.Root>
          ))}
        </Toast.Viewport>
      </Toast.Provider>
    ),
    container,
  );
  const viewport = container.querySelector<ToastViewportElement>("lu-toast-viewport")!;
  const toast = viewport.querySelector<HTMLElement>("[role=status]")!;
  viewport.close(toast);
  expect(manager.toasts().map((each) => each.transitionStatus)).toEqual([undefined]);
  veto = false;
  viewport.close(toast);
  expect(manager.toasts().map((each) => each.transitionStatus)).toEqual(["ending"]);
});
