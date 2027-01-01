// Splitter's client script (decision-62, decision-63, decision-91, TASK-637): defines
// `<lu-splitter>`, the light-DOM element that `Splitter.Root` renders. It implements the WAI-ARIA
// APG Window Splitter pattern over server-rendered HTML:
//
// - Pointer and touch dragging on `[role="separator"]` (`Splitter.ResizeTrigger`), respecting
//   horizontal/vertical orientation and RTL text direction, with `data-dragging` on the root and
//   active handle while dragging.
// - Keyboard resizing on `[role="separator"]`: Arrow keys move the separator along the active axis
//   by `step` (default 5%), Shift+Arrow and PageUp/PageDown move by `large-step` (default 10%),
//   Home and End move to the minimum/maximum (collapsing when collapsible), and Enter toggles
//   collapse on the adjacent collapsible panel (preferring the primary/preceding panel).
// - Collapsing and expanding via `Splitter.CollapseTrigger` (`command="--toggle-panel"` and
//   `commandfor="<panel-id>"`), Enter on an adjacent handle, dragging past the midpoint between
//   `min-size` and `collapsed-size`, or imperatively via `togglePanel` / `collapsePanel` /
//   `expandPanel`. Remembers each panel's expanded size before collapse.
// - Live ARIA synchronization: `aria-valuenow`, `aria-valuemin`, `aria-valuemax`, `aria-controls`
//   on each separator; `data-collapsed`, `inert` (when collapsed to 0%), and `--lu-splitter-size`
//   on each panel; `aria-expanded` and `data-collapsed` on every matching `CollapseTrigger`.
// - Non-bubbling `sizeschange` on `<lu-splitter>` and `collapsedchange` on each `<div data-panel>`,
//   so nested splitters never collide.
//
// It must not import `lumiose`: server-rendered pages load it without the runtime.

import { TOGGLE_PANEL_COMMAND } from "./command.ts";

const EPSILON = 0.01;

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(min, max), Math.max(min, value));

const round2 = (value: number) => Math.round(value * 100) / 100;

const parseNum = (value: string | null | undefined, fallback: number): number => {
  const parsed = Number.parseFloat(value ?? "");
  return Number.isFinite(parsed) ? parsed : fallback;
};

const sameSizes = (a: readonly number[], b: readonly number[]) =>
  a.length === b.length && a.every((v, i) => Math.abs(v - b[i]!) < EPSILON);

interface PanelConfig {
  min: number;
  max: number;
  collapsible: boolean;
  /** Explicitly disabled collapsing (`data-collapsible="false"`). */
  forbidCollapse: boolean;
  collapsedSize: number;
}

interface DragState {
  pointerId: number;
  trigger: HTMLElement;
  beforeIdx: number;
  afterIdx: number;
  vertical: boolean;
  rtl: boolean;
  startPos: number;
  available: number;
  preDragBefore: number;
  preDragAfter: number;
  wasBeforeCollapsed: boolean;
  wasAfterCollapsed: boolean;
}

const cssEscape = (id: string) =>
  typeof CSS !== "undefined" && typeof CSS.escape === "function"
    ? CSS.escape(id)
    : id.replace(/([^\w-])/g, "\\$1");

export class SplitterElement extends HTMLElement {
  #sizes: number[] = [];
  #lastExpanded = new WeakMap<HTMLElement, number>();
  #drag: DragState | undefined;
  #initialized = false;

  /** Owned `[data-panel]` elements in DOM order (excludes nested splitters' panels). */
  get panels(): HTMLElement[] {
    return [...this.querySelectorAll<HTMLElement>("[data-panel]")].filter(
      (el) => el.closest("lu-splitter") === this,
    );
  }

  /** Owned `[role="separator"]` resize triggers in DOM order. */
  get triggers(): HTMLElement[] {
    return [...this.querySelectorAll<HTMLElement>("[role='separator']")].filter(
      (el) => el.closest("lu-splitter") === this,
    );
  }

  /** Current panel sizes as percentages (0–100). Setting updates panels without firing `sizeschange`. */
  get sizes(): number[] {
    if (!this.#initialized) this.#init();
    return [...this.#sizes];
  }

  set sizes(next: readonly number[] | null | undefined) {
    if (!next || next.length === 0) return;
    if (!this.#initialized) this.#init();
    const panels = this.panels;
    if (panels.length === 0) return;
    const normalized = this.#normalize(next, panels);
    if (sameSizes(this.#sizes, normalized)) return;
    this.#applySizes(normalized, panels, false);
  }

  connectedCallback(): void {
    // Handle `sizes` set on the element before custom element upgrade.
    const preUpgrade = Object.hasOwn(this, "sizes")
      ? (this as unknown as { sizes?: number[] }).sizes
      : undefined;
    if (preUpgrade !== undefined) {
      delete (this as unknown as { sizes?: number[] }).sizes;
    }

    this.addEventListener("keydown", this.#onKeyDown);
    this.addEventListener("pointerdown", this.#onPointerDown);
    this.addEventListener("command", this.#onCommand, true);

    const ready = () => {
      if (!this.#initialized) this.#init();
      if (preUpgrade) this.sizes = preUpgrade;
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", ready, { once: true });
    } else {
      queueMicrotask(ready);
    }
  }

  disconnectedCallback(): void {
    this.removeEventListener("keydown", this.#onKeyDown);
    this.removeEventListener("pointerdown", this.#onPointerDown);
    this.removeEventListener("command", this.#onCommand, true);
    this.#endDrag();
  }

  /** Toggles a panel's collapsed state by id or element reference (fires events). */
  togglePanel(target: string | HTMLElement): void {
    const panel = this.#resolvePanel(target);
    if (!panel) return;
    this.#setPanelCollapsed(panel, !panel.hasAttribute("data-collapsed"), true);
  }

  /** Collapses a panel by id or element reference (fires events). */
  collapsePanel(target: string | HTMLElement): void {
    const panel = this.#resolvePanel(target);
    if (!panel) return;
    this.#setPanelCollapsed(panel, true, true);
  }

  /** Expands a panel by id or element reference (fires events). */
  expandPanel(target: string | HTMLElement): void {
    const panel = this.#resolvePanel(target);
    if (!panel) return;
    this.#setPanelCollapsed(panel, false, true);
  }

  /**
   * Programmatically syncs a panel's collapsed state (used by `Splitter.Panel`'s controlled
   * `collapsed` prop): updates sizes without re-firing `collapsedchange` on that panel.
   */
  setCollapsed(target: string | HTMLElement, collapsed: boolean): void {
    const panel = this.#resolvePanel(target);
    if (!panel) return;
    this.#setPanelCollapsed(panel, collapsed, false);
  }

  #resolvePanel(target: string | HTMLElement): HTMLElement | undefined {
    const panels = this.panels;
    if (typeof target === "string") return panels.find((p) => p.id === target);
    return panels.includes(target) ? target : undefined;
  }

  #config(panel: HTMLElement): PanelConfig {
    const min = clamp(parseNum(panel.getAttribute("data-min-size"), 0), 0, 100);
    const max = clamp(parseNum(panel.getAttribute("data-max-size"), 100), min, 100);
    const attr = panel.getAttribute("data-collapsible");
    const collapsible = attr === "" || attr === "true";
    const forbidCollapse = attr === "false";
    const collapsedSize = clamp(parseNum(panel.getAttribute("data-collapsed-size"), 0), 0, 100);
    return { min, max, collapsible, forbidCollapse, collapsedSize };
  }

  #init(): void {
    const panels = this.panels;
    this.#initialized = true;
    if (panels.length === 0) {
      this.#sizes = [];
      return;
    }

    const raw: number[] = [];
    let hasExplicit = false;
    for (const panel of panels) {
      const cfg = this.#config(panel);
      const inlineSize = panel.style.getPropertyValue("--lu-splitter-size");
      const defaultSizeAttr = panel.getAttribute("data-default-size");
      const isCollapsed = panel.hasAttribute("data-collapsed");
      const defaultNum = parseNum(defaultSizeAttr, Number.NaN);
      // Strict CSP moves server styles to a stylesheet. The configured percentage
      // is also present on the panel, including when its inline style is empty.
      const initialSize = parseNum(inlineSize, defaultNum);

      if (Number.isFinite(defaultNum) && defaultNum > cfg.collapsedSize) {
        this.#lastExpanded.set(panel, clamp(defaultNum, cfg.min, cfg.max));
      } else if (!isCollapsed && Number.isFinite(initialSize) && initialSize > cfg.collapsedSize) {
        this.#lastExpanded.set(panel, clamp(initialSize, cfg.min, cfg.max));
      }

      if (isCollapsed) {
        raw.push(cfg.collapsedSize);
        hasExplicit = true;
      } else if (Number.isFinite(initialSize)) {
        raw.push(initialSize);
        hasExplicit = true;
      } else {
        raw.push(Number.NaN);
      }
    }

    const initial = hasExplicit
      ? this.#fillMissingAndNormalize(raw, panels)
      : this.#equalSizes(panels.length);

    this.#sizes = initial;
    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i]!;
      const cfg = this.#config(panel);
      const size = this.#sizes[i]!;
      const collapsed = panel.hasAttribute("data-collapsed");
      if (!collapsed && size > cfg.collapsedSize && !this.#lastExpanded.has(panel)) {
        this.#lastExpanded.set(panel, size);
      }
      this.#writePanelDom(panel, size, collapsed, cfg);
    }
    this.#syncAria(panels);
  }

  #equalSizes(count: number): number[] {
    const each = round2(100 / count);
    const out = Array.from({ length: count }, () => each);
    const sum = out.reduce((a, b) => a + b, 0);
    out[count - 1] = round2(out[count - 1]! + (100 - sum));
    return out;
  }

  #fillMissingAndNormalize(raw: number[], panels: HTMLElement[]): number[] {
    const knownSum = raw.reduce((sum, v) => (Number.isFinite(v) ? sum + Math.max(0, v) : sum), 0);
    const missing = raw.filter((v) => !Number.isFinite(v)).length;
    const share = missing > 0 ? Math.max(0, 100 - knownSum) / missing : 0;
    const filled = raw.map((v) => (Number.isFinite(v) ? Math.max(0, v) : share));
    return this.#normalize(filled, panels);
  }

  #normalize(values: readonly number[], panels: HTMLElement[]): number[] {
    const count = panels.length;
    const next = Array.from({ length: count }, (_, i) =>
      Math.max(0, Number.isFinite(values[i]) ? values[i]! : 0),
    );
    const sum = next.reduce((a, b) => a + b, 0);
    if (sum <= 0) return this.#equalSizes(count);

    // Keep explicitly collapsed panels fixed at their collapsed size while scaling expanded panels.
    const collapsedFlags = panels.map((panel, i) => {
      const cfg = this.#config(panel);
      return (
        panel.hasAttribute("data-collapsed") && Math.abs(next[i]! - cfg.collapsedSize) < EPSILON
      );
    });
    const fixedSum = next.reduce((acc, v, i) => (collapsedFlags[i] ? acc + v : acc), 0);
    const flexSum = next.reduce((acc, v, i) => (collapsedFlags[i] ? acc : acc + v), 0);
    const targetFlex = Math.max(0, 100 - fixedSum);

    const out = next.map((v, i) => {
      if (collapsedFlags[i]) return round2(v);
      return flexSum > 0 ? round2((v / flexSum) * targetFlex) : 0;
    });

    // Adjust the last non-collapsed panel (or last panel) so total is exactly 100.
    const total = out.reduce((a, b) => a + b, 0);
    const adjustIdx = collapsedFlags.lastIndexOf(false);
    const idx = adjustIdx !== -1 ? adjustIdx : count - 1;
    out[idx] = round2(Math.max(0, out[idx]! + (100 - total)));
    return out;
  }

  #writePanelDom(panel: HTMLElement, size: number, collapsed: boolean, cfg: PanelConfig): void {
    panel.style.setProperty("--lu-splitter-size", String(size));
    panel.toggleAttribute("data-collapsed", collapsed);
    const shouldInert = collapsed && cfg.collapsedSize <= 0 && size <= EPSILON;
    panel.toggleAttribute("inert", shouldInert);
  }

  #applySizes(next: number[], panels: HTMLElement[], report: boolean): void {
    const prevSizes = [...this.#sizes];
    const changedCollapsed: HTMLElement[] = [];

    this.#sizes = next;
    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i]!;
      const cfg = this.#config(panel);
      const size = next[i]!;
      const wasCollapsed = panel.hasAttribute("data-collapsed");
      const nowCollapsed =
        !cfg.forbidCollapse &&
        (cfg.collapsible || wasCollapsed) &&
        size <= cfg.collapsedSize + EPSILON &&
        (cfg.min > cfg.collapsedSize || wasCollapsed || size <= EPSILON);

      if (!nowCollapsed && size > cfg.collapsedSize + EPSILON) {
        this.#lastExpanded.set(panel, size);
      }
      if (wasCollapsed !== nowCollapsed) changedCollapsed.push(panel);
      this.#writePanelDom(panel, size, nowCollapsed, cfg);
    }

    this.#syncAria(panels);

    for (const panel of changedCollapsed) {
      panel.dispatchEvent(new Event("collapsedchange"));
    }
    if (report && !sameSizes(prevSizes, this.#sizes)) {
      this.dispatchEvent(new Event("sizeschange"));
    }
  }

  /** Adjacent panel indices around a resize trigger. */
  #adjacentPanels(trigger: HTMLElement): [number, number] | undefined {
    const panels = this.panels;
    const items = [
      ...this.querySelectorAll<HTMLElement>("[data-panel], [role='separator']"),
    ].filter((el) => el.closest("lu-splitter") === this);
    const at = items.indexOf(trigger);
    if (at === -1) return undefined;

    let before: HTMLElement | undefined;
    for (let i = at - 1; i >= 0; i--) {
      if (items[i]!.hasAttribute("data-panel")) {
        before = items[i];
        break;
      }
    }
    let after: HTMLElement | undefined;
    for (let i = at + 1; i < items.length; i++) {
      if (items[i]!.hasAttribute("data-panel")) {
        after = items[i];
        break;
      }
    }
    if (!before || !after) return undefined;
    const beforeIdx = panels.indexOf(before);
    const afterIdx = panels.indexOf(after);
    if (beforeIdx === -1 || afterIdx === -1) return undefined;
    return [beforeIdx, afterIdx];
  }

  #syncAria(panels: HTMLElement[]): void {
    for (const trigger of this.triggers) {
      const pair = this.#adjacentPanels(trigger);
      if (!pair) continue;
      const [beforeIdx, afterIdx] = pair;
      const before = panels[beforeIdx]!;
      const after = panels[afterIdx]!;
      const cfgA = this.#config(before);
      const cfgB = this.#config(after);
      const sizeA = this.#sizes[beforeIdx] ?? 0;
      const sizeB = this.#sizes[afterIdx] ?? 0;
      const pairTotal = sizeA + sizeB;

      const lowA = cfgA.collapsible ? Math.min(cfgA.min, cfgA.collapsedSize) : cfgA.min;
      const lowB = cfgB.collapsible ? Math.min(cfgB.min, cfgB.collapsedSize) : cfgB.min;
      const minVal = clamp(Math.max(lowA, pairTotal - cfgB.max), 0, 100);
      const maxVal = clamp(Math.min(cfgA.max, pairTotal - lowB), minVal, 100);

      if (before.id) trigger.setAttribute("aria-controls", before.id);
      trigger.setAttribute("aria-valuenow", String(Math.round(sizeA)));
      trigger.setAttribute("aria-valuemin", String(Math.round(minVal)));
      trigger.setAttribute("aria-valuemax", String(Math.round(maxVal)));
    }

    // Sync every CollapseTrigger targeting one of this splitter's panels.
    for (const panel of panels) {
      if (!panel.id) continue;
      const collapsed = panel.hasAttribute("data-collapsed");
      const selector = `button[command="${TOGGLE_PANEL_COMMAND}"][commandfor="${cssEscape(panel.id)}"]`;
      for (const button of document.querySelectorAll<HTMLButtonElement>(selector)) {
        const owner = this.#ownerOf(button, panel.id);
        if (owner !== panel) continue;
        button.setAttribute("aria-expanded", collapsed ? "false" : "true");
        button.toggleAttribute("data-collapsed", collapsed);
      }
    }
  }

  /** Resolves which panel element a CollapseTrigger button targets. */
  #ownerOf(button: HTMLElement, panelId: string): HTMLElement | null {
    // Walk up ancestor splitters first so nested splitters resolve locally when possible.
    let node: HTMLElement | null = button.closest("lu-splitter");
    while (node) {
      const match = (node as SplitterElement).panels?.find((p) => p.id === panelId);
      if (match) return match;
      node = node.parentElement?.closest("lu-splitter") ?? null;
    }
    const global = document.getElementById(panelId);
    return global?.hasAttribute("data-panel") ? global : null;
  }

  #setPanelCollapsed(panel: HTMLElement, wantCollapsed: boolean, reportPanelEvent: boolean): void {
    if (!this.#initialized) this.#init();
    const panels = this.panels;
    const idx = panels.indexOf(panel);
    if (idx === -1) return;
    const cfg = this.#config(panel);
    if (wantCollapsed && cfg.forbidCollapse) return;

    const currentlyCollapsed = panel.hasAttribute("data-collapsed");
    if (currentlyCollapsed === wantCollapsed) return;

    const next = [...this.#sizes];
    const current = next[idx]!;
    const neighborOrder = this.#neighborIndices(idx, panels.length);

    if (wantCollapsed) {
      if (current > cfg.collapsedSize + EPSILON) {
        this.#lastExpanded.set(panel, current);
      }
      let freed = current - cfg.collapsedSize;
      next[idx] = cfg.collapsedSize;
      // Give freed space to neighbors (prefer immediate sibling), respecting their maxSize first.
      for (const n of neighborOrder) {
        if (freed <= EPSILON) break;
        const nPanel = panels[n]!;
        if (nPanel.hasAttribute("data-collapsed")) continue;
        const nCfg = this.#config(nPanel);
        const room = Math.max(0, nCfg.max - next[n]!);
        const add = Math.min(freed, room);
        next[n] = round2(next[n]! + add);
        freed = round2(freed - add);
      }
      if (freed > EPSILON && neighborOrder.length > 0) {
        const fallback =
          neighborOrder.find((n) => !panels[n]!.hasAttribute("data-collapsed")) ??
          neighborOrder[0]!;
        next[fallback] = round2(next[fallback]! + freed);
      }
    } else {
      const fallbackRestore =
        cfg.min > cfg.collapsedSize
          ? Math.max(cfg.min, Math.min(cfg.max, 25))
          : Math.min(cfg.max, round2(100 / panels.length));
      const desired = clamp(
        this.#lastExpanded.get(panel) ?? fallbackRestore,
        Math.max(cfg.min, cfg.collapsedSize + EPSILON),
        cfg.max,
      );
      let needed = Math.max(0, desired - current);
      let taken = 0;
      for (const n of neighborOrder) {
        if (needed <= EPSILON) break;
        const nPanel = panels[n]!;
        if (nPanel.hasAttribute("data-collapsed")) continue;
        const nCfg = this.#config(nPanel);
        const spare = Math.max(0, next[n]! - nCfg.min);
        const take = Math.min(needed, spare);
        next[n] = round2(next[n]! - take);
        taken = round2(taken + take);
        needed = round2(needed - take);
      }
      if (taken <= EPSILON && neighborOrder.length > 0) {
        // Fallback when neighbors are already at their minSize: still allow restoring from neighbor.
        const n = neighborOrder[0]!;
        const take = Math.min(desired - current, next[n]!);
        next[n] = round2(next[n]! - take);
        taken = round2(take);
      }
      next[idx] = round2(current + taken);
    }

    const prevSizes = [...this.#sizes];
    this.#sizes = next;
    for (let i = 0; i < panels.length; i++) {
      const p = panels[i]!;
      const pCfg = this.#config(p);
      const pCollapsed = i === idx ? wantCollapsed : p.hasAttribute("data-collapsed");
      this.#writePanelDom(p, next[i]!, pCollapsed, pCfg);
    }
    this.#syncAria(panels);

    if (reportPanelEvent) {
      panel.dispatchEvent(new Event("collapsedchange"));
    }
    if (!sameSizes(prevSizes, this.#sizes)) {
      this.dispatchEvent(new Event("sizeschange"));
    }
  }

  #neighborIndices(idx: number, count: number): number[] {
    const out: number[] = [];
    // Prefer the next sibling (e.g. left sidebar gives/takes space from main), then previous.
    if (idx + 1 < count) out.push(idx + 1);
    if (idx - 1 >= 0) out.push(idx - 1);
    for (let d = 2; d < count; d++) {
      if (idx + d < count) out.push(idx + d);
      if (idx - d >= 0) out.push(idx - d);
    }
    return out;
  }

  #resizePair(
    beforeIdx: number,
    afterIdx: number,
    wantedBefore: number,
    mode: "pointer" | "keyboard",
    report: boolean,
    preDragBefore?: number,
    preDragAfter?: number,
  ): void {
    const panels = this.panels;
    const before = panels[beforeIdx]!;
    const after = panels[afterIdx]!;
    const cfgA = this.#config(before);
    const cfgB = this.#config(after);

    const prevSizes = [...this.#sizes];
    const currentA = prevSizes[beforeIdx]!;
    const currentB = prevSizes[afterIdx]!;
    const pairTotal = round2(currentA + currentB);

    const wasCollapsedA = before.hasAttribute("data-collapsed");
    const wasCollapsedB = after.hasAttribute("data-collapsed");

    const minA = Math.max(cfgA.min, pairTotal - cfgB.max);
    const maxA = Math.min(cfgA.max, pairTotal - cfgB.min);

    let newA = wantedBefore;
    let collapsedA = false;
    let collapsedB = false;

    const canCollapseA = cfgA.collapsible && pairTotal - cfgA.collapsedSize <= cfgB.max + EPSILON;
    const canCollapseB = cfgB.collapsible && pairTotal - cfgB.collapsedSize <= cfgA.max + EPSILON;

    const thresholdA =
      cfgA.min > cfgA.collapsedSize ? (cfgA.min + cfgA.collapsedSize) / 2 : cfgA.collapsedSize;
    const thresholdB =
      cfgB.min > cfgB.collapsedSize ? (cfgB.min + cfgB.collapsedSize) / 2 : cfgB.collapsedSize;

    const wantedB = pairTotal - wantedBefore;

    if (mode === "keyboard") {
      const delta = wantedBefore - currentA;
      if (wasCollapsedA && delta > 0) {
        // Stepping up from collapsed jumps straight to at least minSize.
        newA = clamp(Math.max(cfgA.min, wantedBefore), minA, maxA);
      } else if (wasCollapsedB && delta < 0) {
        // Stepping down from after-collapsed expands after to at least its minSize.
        const expandedB = clamp(Math.max(cfgB.min, wantedB), cfgB.min, cfgB.max);
        newA = clamp(pairTotal - expandedB, minA, maxA);
      } else if (canCollapseA && wantedBefore < minA - EPSILON) {
        newA = cfgA.collapsedSize;
        collapsedA = true;
      } else if (canCollapseB && wantedB < cfgB.min - EPSILON) {
        newA = round2(pairTotal - cfgB.collapsedSize);
        collapsedB = true;
      } else {
        newA = clamp(wantedBefore, minA, maxA);
      }
    } else {
      if (canCollapseA && wantedBefore < thresholdA) {
        newA = cfgA.collapsedSize;
        collapsedA = true;
      } else if (canCollapseB && wantedB < thresholdB) {
        newA = round2(pairTotal - cfgB.collapsedSize);
        collapsedB = true;
      } else {
        newA = clamp(wantedBefore, minA, maxA);
      }
    }

    newA = round2(newA);
    const newB = round2(Math.max(0, pairTotal - newA));

    // Remember expanded size when collapsing during a drag or keyboard resize.
    if (collapsedA && !wasCollapsedA) {
      const remember = preDragBefore ?? currentA;
      if (remember > cfgA.collapsedSize + EPSILON) this.#lastExpanded.set(before, remember);
    } else if (!collapsedA && newA > cfgA.collapsedSize + EPSILON) {
      this.#lastExpanded.set(before, newA);
    }
    if (collapsedB && !wasCollapsedB) {
      const remember = preDragAfter ?? currentB;
      if (remember > cfgB.collapsedSize + EPSILON) this.#lastExpanded.set(after, remember);
    } else if (!collapsedB && newB > cfgB.collapsedSize + EPSILON) {
      this.#lastExpanded.set(after, newB);
    }

    const next = [...prevSizes];
    next[beforeIdx] = newA;
    next[afterIdx] = newB;

    if (
      sameSizes(prevSizes, next) &&
      wasCollapsedA === collapsedA &&
      wasCollapsedB === collapsedB
    ) {
      return;
    }

    this.#sizes = next;
    this.#writePanelDom(before, newA, collapsedA, cfgA);
    this.#writePanelDom(after, newB, collapsedB, cfgB);
    this.#syncAria(panels);

    if (report) {
      if (wasCollapsedA !== collapsedA) before.dispatchEvent(new Event("collapsedchange"));
      if (wasCollapsedB !== collapsedB) after.dispatchEvent(new Event("collapsedchange"));
      if (!sameSizes(prevSizes, this.#sizes)) this.dispatchEvent(new Event("sizeschange"));
    }
  }

  #onCommand = (event: Event) => {
    const cmd = event as Event & { command?: string; source?: HTMLElement | null };
    if (cmd.command !== TOGGLE_PANEL_COMMAND) return;
    if (cmd.source?.getAttribute("aria-disabled") === "true") return;
    const target = event.target as HTMLElement | null;
    if (!target || !target.hasAttribute?.("data-panel") || target.closest("lu-splitter") !== this) {
      return;
    }
    this.#setPanelCollapsed(target, !target.hasAttribute("data-collapsed"), true);
  };

  #onKeyDown = (event: KeyboardEvent) => {
    const trigger = (event.target as Element | null)?.closest?.<HTMLElement>("[role='separator']");
    if (!trigger || trigger.closest("lu-splitter") !== this) return;
    if (
      trigger.getAttribute("aria-disabled") === "true" ||
      this.hasAttribute("disabled") ||
      event.isComposing ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey
    ) {
      return;
    }
    if (!this.#initialized) this.#init();
    const pair = this.#adjacentPanels(trigger);
    if (!pair) return;
    const [beforeIdx, afterIdx] = pair;
    const panels = this.panels;
    const before = panels[beforeIdx]!;
    const after = panels[afterIdx]!;

    if (event.key === "Enter") {
      const cfgA = this.#config(before);
      const cfgB = this.#config(after);
      if (cfgA.collapsible) {
        event.preventDefault();
        this.#setPanelCollapsed(before, !before.hasAttribute("data-collapsed"), true);
      } else if (cfgB.collapsible) {
        event.preventDefault();
        this.#setPanelCollapsed(after, !after.hasAttribute("data-collapsed"), true);
      }
      return;
    }

    const vertical = this.getAttribute("data-orientation") === "vertical";
    const rtl = !vertical && getComputedStyle(this).direction === "rtl";
    const step = parseNum(this.getAttribute("step"), 5);
    const largeStep = parseNum(this.getAttribute("large-step"), 10);
    const amount = event.shiftKey ? largeStep : step;
    const currentA = this.#sizes[beforeIdx]!;
    const pairTotal = round2(currentA + this.#sizes[afterIdx]!);

    if (event.key === "Home") {
      event.preventDefault();
      const cfgA = this.#config(before);
      const cfgB = this.#config(after);
      const minTarget = cfgA.collapsible
        ? cfgA.collapsedSize
        : Math.max(cfgA.min, pairTotal - cfgB.max);
      if (cfgA.collapsible && !before.hasAttribute("data-collapsed")) {
        this.#setPanelCollapsed(before, true, true);
      } else {
        this.#resizePair(beforeIdx, afterIdx, minTarget, "keyboard", true);
      }
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      const cfgA = this.#config(before);
      const cfgB = this.#config(after);
      if (cfgB.collapsible && !after.hasAttribute("data-collapsed")) {
        this.#setPanelCollapsed(after, true, true);
      } else {
        const maxTarget = Math.min(cfgA.max, pairTotal - cfgB.min);
        this.#resizePair(beforeIdx, afterIdx, maxTarget, "keyboard", true);
      }
      return;
    }

    let delta = 0;
    if (event.key === "PageUp") {
      delta = largeStep;
    } else if (event.key === "PageDown") {
      delta = -largeStep;
    } else if (vertical) {
      if (event.key === "ArrowDown") delta = amount;
      else if (event.key === "ArrowUp") delta = -amount;
    } else {
      if (event.key === "ArrowRight") delta = rtl ? -amount : amount;
      else if (event.key === "ArrowLeft") delta = rtl ? amount : -amount;
    }

    if (delta === 0) return;
    event.preventDefault();
    this.#resizePair(beforeIdx, afterIdx, currentA + delta, "keyboard", true);
  };

  #onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 || !event.isPrimary) return;
    const trigger = (event.target as Element | null)?.closest?.<HTMLElement>("[role='separator']");
    if (!trigger || trigger.closest("lu-splitter") !== this) return;
    if (trigger.getAttribute("aria-disabled") === "true" || this.hasAttribute("disabled")) return;

    if (!this.#initialized) this.#init();
    const pair = this.#adjacentPanels(trigger);
    if (!pair) return;
    const [beforeIdx, afterIdx] = pair;
    const panels = this.panels;

    event.preventDefault();
    trigger.focus({ preventScroll: true });
    getSelection()?.removeAllRanges();

    const vertical = this.getAttribute("data-orientation") === "vertical";
    const rtl = !vertical && getComputedStyle(this).direction === "rtl";
    const panelsPx = panels.reduce(
      (sum, p) =>
        sum + (vertical ? p.getBoundingClientRect().height : p.getBoundingClientRect().width),
      0,
    );
    const triggersPx = this.triggers.reduce(
      (sum, t) =>
        sum + (vertical ? t.getBoundingClientRect().height : t.getBoundingClientRect().width),
      0,
    );
    const containerBox = this.getBoundingClientRect();
    const containerPx = vertical ? containerBox.height : containerBox.width;
    const available = panelsPx > 0 ? panelsPx : Math.max(0, containerPx - triggersPx);

    this.#drag = {
      pointerId: event.pointerId,
      trigger,
      beforeIdx,
      afterIdx,
      vertical,
      rtl,
      startPos: vertical ? event.clientY : event.clientX,
      available,
      preDragBefore: this.#sizes[beforeIdx]!,
      preDragAfter: this.#sizes[afterIdx]!,
      wasBeforeCollapsed: panels[beforeIdx]!.hasAttribute("data-collapsed"),
      wasAfterCollapsed: panels[afterIdx]!.hasAttribute("data-collapsed"),
    };

    this.setAttribute("data-dragging", "");
    trigger.setAttribute("data-dragging", "");
    document.addEventListener("pointermove", this.#onPointerMove, true);
    document.addEventListener("pointerup", this.#onPointerUp, true);
    document.addEventListener("pointercancel", this.#onPointerUp, true);
  };

  #onPointerMove = (event: PointerEvent) => {
    const drag = this.#drag;
    if (!drag || event.pointerId !== drag.pointerId) return;
    const currentPos = drag.vertical ? event.clientY : event.clientX;
    const rawDelta = currentPos - drag.startPos;
    const deltaPx = drag.rtl ? -rawDelta : rawDelta;
    const deltaPct = drag.available > 0 ? (deltaPx / drag.available) * 100 : 0;
    const wantedBefore = drag.preDragBefore + deltaPct;

    this.#resizePair(
      drag.beforeIdx,
      drag.afterIdx,
      wantedBefore,
      "pointer",
      true,
      drag.wasBeforeCollapsed ? undefined : drag.preDragBefore,
      drag.wasAfterCollapsed ? undefined : drag.preDragAfter,
    );
  };

  #onPointerUp = (event: PointerEvent) => {
    if (!this.#drag || event.pointerId !== this.#drag.pointerId) return;
    this.#endDrag();
  };

  #endDrag(): void {
    const drag = this.#drag;
    if (!drag) return;
    this.#drag = undefined;
    this.removeAttribute("data-dragging");
    drag.trigger.removeAttribute("data-dragging");
    document.removeEventListener("pointermove", this.#onPointerMove, true);
    document.removeEventListener("pointerup", this.#onPointerUp, true);
    document.removeEventListener("pointercancel", this.#onPointerUp, true);
  }
}

/**
 * Fallback click delegation for `Splitter.CollapseTrigger` in browsers without invoker commands
 * (`command="--toggle-panel"`). Registered once on `document` when `<lu-splitter>` is defined.
 */
function handleFallbackClick(event: MouseEvent): void {
  if ("command" in HTMLButtonElement.prototype) return;
  const button = (event.target as Element | null)?.closest?.<HTMLButtonElement>(
    `button[command="${TOGGLE_PANEL_COMMAND}"][commandfor]`,
  );
  if (!button || button.disabled || button.getAttribute("aria-disabled") === "true") return;
  const targetId = button.getAttribute("commandfor");
  if (!targetId) return;

  // Resolve locally in ancestor splitters first, then globally by id.
  let node: HTMLElement | null = button.closest("lu-splitter");
  while (node) {
    const splitter = node as SplitterElement;
    const match = splitter.panels?.find((p) => p.id === targetId);
    if (match) {
      splitter.togglePanel(match);
      return;
    }
    node = node.parentElement?.closest("lu-splitter") ?? null;
  }
  const panel = document.getElementById(targetId);
  const splitter = panel?.closest("lu-splitter") as SplitterElement | null;
  if (panel && splitter) splitter.togglePanel(panel);
}

if (!customElements.get("lu-splitter")) {
  customElements.define("lu-splitter", SplitterElement);
  document.addEventListener("click", handleFallbackClick);
}
