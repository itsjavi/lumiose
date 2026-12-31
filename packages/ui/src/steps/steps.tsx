// Steps (decision-62, decision-92, TASK-650): horizontal and vertical multi-step progress and
// wizard primitive. Renders a semantic `<ol role="list">` inside `<lu-steps>` (never forcing
// `role="tablist"`), marks the active step with `aria-current="step"`, announces completed steps
// with localized visually-hidden status text, and auto-derives `count` and step indices in both
// SSR and the browser. Supports interactive wizards (`Steps.Trigger` + `Steps.Content` +
// `Steps.CompletedContent` + `Steps.PrevTrigger`/`Steps.NextTrigger`), multi-page routed steppers
// (`Steps.Link`), progress-only trackers, `linear` enforcement, and both vertical sidebar and
// vertical nested-item layouts.
import {
  createContext,
  effect,
  isServer,
  onCleanup,
  ref,
  signal,
  untrack,
  useContext,
} from "lumiose";
import { chained } from "../batched.ts";
import { stepsLabels } from "../locale/labels.ts";
import { notInside } from "../not-inside.ts";
import type {
  StepsChangeDetail,
  StepsElement,
  StepsItemState,
  StepsOrientation,
} from "./steps.script.ts";
import stepsScript from "./steps.script.ts?client";

export type {
  StepsChangeDetail,
  StepsElement,
  StepsItemState,
  StepsOrientation,
} from "./steps.script.ts";
import type { Without } from "../without.ts";

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /**
       * Steps' element, rendered by `Steps.Root`. Properties `step`, `count`, `linear`, and
       * `orientation`; events `stepchange` and `stepcomplete`; and state attributes
       * `data-orientation`, `data-linear`, and `data-complete`.
       */
      "lu-steps": JSX.HTMLProps<StepsElement> & {
        step?: number;
        count?: number;
        linear?: boolean;
        orientation?: StepsOrientation;
      };
    }
  }
}

/**
 * The element props Root passes to `<lu-steps>`, without the brand of intrinsic elements' props,
 * so that `bind:step` applies to `Steps.Root`.
 */
type ElementProps = {
  [
    K in keyof JSX.HTMLProps<StepsElement> as K extends string ? K : never
  ]: JSX.HTMLProps<StepsElement>[K];
};

/**
 * `Steps.Root` renders `<lu-steps>` around the step list, content panels, and optional navigation
 * triggers. `bind:step={signal}` stands in for `step` and `onStepChange`.
 */
export interface StepsRootProps extends Without<ElementProps, "children" | "lang"> {
  /**
   * Controlled 0-based active step index (`0..count`, where `step === count` completes every step
   * and reveals `Steps.CompletedContent`). Pair with `onStepChange` (or use `bind:step`).
   */
  step?: number;
  /** Initial 0-based step index when `step` is left out. Default `0`. */
  defaultStep?: number;
  /**
   * Total number of steps. Optional: auto-derived from the rendered `Steps.Item` count when
   * omitted, both during SSR and dynamically on client upgrade.
   */
  count?: number;
  /** Called when the active step changes (`stepchange` DOM event), with the new 0-based index. */
  onStepChange?: (step: number) => void;
  /** Called when the active step reaches `count` (`stepcomplete` DOM event). */
  onStepComplete?: () => void;
  /**
   * Blocks jumping forward to incomplete steps (`index > step`); users can still return to
   * completed steps or advance sequentially via `Steps.NextTrigger`. Default `false`.
   */
  linear?: boolean;
  /** Layout and arrow-key direction: `"horizontal"` (default) or `"vertical"`. */
  orientation?: StepsOrientation;
  /** BCP 47 language tag for localized `"Completed"`, `"Previous"`, and `"Next"` labels. */
  lang?: string;
  /** The `Steps` parts (`List`, `Content`, `CompletedContent`, `PrevTrigger`, `NextTrigger`). */
  children?: JSX.Element;
}

/**
 * `Steps.List` renders a semantic `<ol role="list" data-list="">` (`role="list"` preserves list
 * semantics in Safari when `list-style: none` is applied).
 */
export type StepsListProps = JSX.IntrinsicElements["ol"];

/**
 * `Steps.Item` renders a `<li data-item="">` exposing `data-state="complete" | "current" |
 * "incomplete"` and boolean attributes `data-complete`, `data-current`, `data-incomplete`.
 */
export type StepsItemProps = JSX.IntrinsicElements["li"] & {
  /** 0-based step index. Optional: auto-derived in render order (`0, 1, 2, …`) when omitted. */
  index?: number;
};

/**
 * `Steps.Trigger` renders a `<button type="button" data-trigger="">` for interactive client
 * wizards. Sets `aria-current="step"` when active, disables jumping ahead in `linear` mode, and
 * announces a localized visually-hidden `"Completed"` status on finished steps.
 */
export type StepsTriggerProps = JSX.IntrinsicElements["button"];

/**
 * `Steps.Link` renders an `<a data-link="">` for multi-page routed steppers. Works with zero
 * JavaScript as a normal link, sets `aria-current="step"` when active, and announces a localized
 * visually-hidden `"Completed"` status on finished steps.
 */
export type StepsLinkProps = JSX.IntrinsicElements["a"] & {
  /** Disables navigation by omitting `href` and setting `role="link"` and `aria-disabled="true"`. */
  disabled?: boolean;
};

/**
 * `Steps.Indicator` renders `<span data-indicator="" aria-hidden="true">`. When left empty, shows
 * the 1-based step number (`data-step`) and switches to `--lu-icon-check` on `data-complete`;
 * custom children are preserved untouched.
 */
export type StepsIndicatorProps = JSX.IntrinsicElements["span"];

/** `Steps.Title` renders `<span data-title="">` for the step's primary label. */
export type StepsTitleProps = JSX.IntrinsicElements["span"];

/** `Steps.Description` renders `<span data-description="">` for a secondary step subtitle. */
export type StepsDescriptionProps = JSX.IntrinsicElements["span"];

/**
 * `Steps.Separator` renders `<span data-separator="" aria-hidden="true">`, the connector line
 * between steps reflecting `data-state` and `data-complete`.
 */
export type StepsSeparatorProps = JSX.IntrinsicElements["span"];

/**
 * `Steps.Content` renders `<div data-content="">`, visible when `step === index` and `hidden`
 * otherwise. Works both as a sibling of `Steps.List` and nested directly inside `Steps.Item`.
 */
export type StepsContentProps = JSX.IntrinsicElements["div"] & {
  /**
   * 0-based step index matching its `Steps.Item`. Optional: inherited from an enclosing
   * `Steps.Item` or auto-derived in render order (`0, 1, 2, …`) when omitted.
   */
  index?: number;
};

/**
 * `Steps.CompletedContent` renders `<div data-completed-content="">`, visible when all steps are
 * completed (`step === count`) and `hidden` otherwise.
 */
export type StepsCompletedContentProps = JSX.IntrinsicElements["div"];

/**
 * `Steps.PrevTrigger` renders `<button type="button" data-prev="">` that steps backward and
 * disables at step `0`. Leave empty for the default theme's RTL-mirrored chevron and localized
 * `"Previous"` `aria-label`.
 */
export type StepsPrevTriggerProps = JSX.IntrinsicElements["button"];

/**
 * `Steps.NextTrigger` renders `<button type="button" data-next="">` that steps forward up to
 * `count` and disables once completed. Leave empty for the default theme's RTL-mirrored chevron
 * and localized `"Next"` `aria-label`.
 */
export type StepsNextTriggerProps = JSX.IntrinsicElements["button"];

interface StepsContextValue {
  step: () => number;
  count: () => number;
  linear: () => boolean;
  orientation: () => StepsOrientation;
  lang: () => string | undefined;
  allocateItemIndex: () => number;
  allocateContentIndex: () => number;
  registerItem: (token: object) => () => void;
}

interface ItemContextValue {
  index: () => number;
  state: () => StepsItemState;
  registerControl: () => void;
}

const StepsContext = createContext<StepsContextValue>();
const ItemContext = createContext<ItemContextValue>();

function useSteps(part: string): StepsContextValue {
  const context = useContext(StepsContext);
  if (!context) throw notInside(`Steps.${part}`, "<Steps.Root>");
  return context;
}

function useItem(part: string): ItemContextValue {
  const context = useContext(ItemContext);
  if (!context) throw notInside(`Steps.${part}`, "<Steps.Item>");
  return context;
}

function stateOf(index: number, step: number): StepsItemState {
  if (index < step) return "complete";
  if (index === step) return "current";
  return "incomplete";
}

function hasCustomButtonLabel(rest: JSX.IntrinsicElements["button"]): boolean {
  return rest["aria-label"] !== undefined || rest["aria-labelledby"] !== undefined;
}

function Root({
  step,
  defaultStep,
  count,
  onStepChange,
  onStepComplete,
  linear,
  orientation,
  lang,
  children,
  ...rest
}: StepsRootProps) {
  // Interactive triggers, Prev/Next, linear mode, SR status sync, and RTL keyboard nav (decision-63).
  stepsScript();
  const hostRef = ref<StepsElement>();
  const initialStep = untrack(() => Math.max(0, Math.floor(step ?? defaultStep ?? 0)));
  const currentStep = signal(initialStep);
  const registered = signal<object[]>([]);
  let nextItemIndex = 0;
  let nextContentIndex = 0;

  effect(() => {
    const next = step;
    if (next === undefined) return;
    const normalized = Math.max(0, Math.floor(next));
    currentStep.set(normalized);
    const host = hostRef();
    if (host?.isConnected && host.step !== normalized) host.step = normalized;
  });

  const effectiveCount = () => {
    if (count !== undefined && Number.isFinite(count) && count >= 0) return Math.floor(count);
    return registered().length;
  };

  const activeStep = () => {
    const raw = step !== undefined ? Math.max(0, Math.floor(step)) : currentStep();
    const total = effectiveCount();
    // During SSR without an explicit `count`, items register as they render, so avoid clamping
    // against a partial count before all items have rendered.
    if (isServer && count === undefined) return raw;
    return total > 0 ? Math.min(total, raw) : raw;
  };

  const context: StepsContextValue = {
    step: activeStep,
    count: effectiveCount,
    linear: () => linear === true,
    orientation: () => orientation ?? "horizontal",
    lang: () => lang,
    allocateItemIndex: () => nextItemIndex++,
    allocateContentIndex: () => nextContentIndex++,
    registerItem: (token) => {
      untrack(() => registered.update((list) => [...list, token]));
      return () =>
        untrack(() => registered.update((list) => list.filter((each) => each !== token)));
    },
  };

  return (
    <StepsContext value={context}>
      <lu-steps
        {...rest}
        ref={(element: StepsElement) => {
          hostRef(element);
          rest.ref?.(element);
        }}
        step={activeStep()}
        count={count}
        linear={context.linear() || undefined}
        orientation={context.orientation()}
        lang={lang}
        data-orientation={context.orientation()}
        data-linear={context.linear() ? "" : undefined}
        data-complete={context.count() > 0 && context.step() >= context.count() ? "" : undefined}
        on:stepchange={chained(rest["on:stepchange"], (event: Event) => {
          const detail = (event as CustomEvent<StepsChangeDetail>).detail;
          if (!detail) return;
          if (detail.step !== untrack(currentStep)) {
            currentStep.set(detail.step);
            onStepChange?.(detail.step);
          }
          const controlled = untrack(() => step);
          if (controlled !== undefined) {
            const clamped = Math.max(0, Math.floor(controlled));
            if (clamped !== untrack(currentStep)) currentStep.set(clamped);
            const host = hostRef();
            if (host?.isConnected && host.step !== clamped) host.step = clamped;
          }
        })}
        on:stepcomplete={chained(rest["on:stepcomplete"], () => {
          onStepComplete?.();
        })}
      >
        {children}
      </lu-steps>
    </StepsContext>
  );
}

function List({ children, ...rest }: StepsListProps) {
  const steps = useSteps("List");
  return (
    <ol role="list" {...rest} data-list="" data-orientation={steps.orientation()}>
      {children}
    </ol>
  );
}

function Item({ index, children, ...rest }: StepsItemProps) {
  const steps = useSteps("Item");
  const allocated = untrack(() => steps.allocateItemIndex());
  const token = {};
  const unregister = steps.registerItem(token);
  onCleanup(unregister);

  const resolvedIndex = () => (index !== undefined ? index : allocated);
  const state = () => stateOf(resolvedIndex(), steps.step());

  // A Trigger or Link carries the status itself. Resolve children once under ItemContext
  // before emitting the opening <li> on the server, including controls inside wrappers.
  const hasControl = signal(false);
  let content: JSX.Element;
  const current = () => {
    if (isServer) content = children;
    return !hasControl() && state() === "current" ? "step" : undefined;
  };
  const itemContext: ItemContextValue = {
    index: resolvedIndex,
    state,
    registerControl() {
      hasControl.set(true);
      onCleanup(() => hasControl.set(false));
    },
  };

  return (
    <ItemContext value={itemContext}>
      <li
        {...rest}
        data-item=""
        aria-current={current()}
        data-index={resolvedIndex()}
        data-state={state()}
        data-complete={state() === "complete" ? "" : undefined}
        data-current={state() === "current" ? "" : undefined}
        data-incomplete={state() === "incomplete" ? "" : undefined}
      >
        {isServer ? content : children}
        {!hasControl() && <Status />}
      </li>
    </ItemContext>
  );
}

function Status() {
  const steps = useSteps("Item");
  const item = useItem("Item");
  return (
    <span data-sr-status="" hidden={item.state() !== "complete" || undefined}>
      {item.state() === "complete" ? `, ${stepsLabels(steps.lang()).completed}` : ""}
    </span>
  );
}

function Trigger({ children, disabled, ...rest }: StepsTriggerProps) {
  const steps = useSteps("Trigger");
  const item = useItem("Trigger");
  item.registerControl();
  const state = () => item.state();
  const blocked = () => disabled === true || (steps.linear() && item.index() > steps.step());
  return (
    <button
      type="button"
      {...rest}
      data-trigger=""
      data-state={state()}
      data-complete={state() === "complete" ? "" : undefined}
      data-current={state() === "current" ? "" : undefined}
      data-incomplete={state() === "incomplete" ? "" : undefined}
      data-locked={disabled === true ? "" : undefined}
      aria-current={state() === "current" ? "step" : undefined}
      disabled={blocked() || undefined}
    >
      {children}
      <Status />
    </button>
  );
}

function Link({ children, href, disabled, ...rest }: StepsLinkProps) {
  const steps = useSteps("Link");
  const item = useItem("Link");
  item.registerControl();
  const state = () => item.state();
  const blocked = () => disabled === true || (steps.linear() && item.index() > steps.step());
  return (
    <a
      {...rest}
      href={blocked() ? undefined : href}
      data-href={blocked() && href !== undefined ? href : undefined}
      role={blocked() ? (rest.role ?? "link") : rest.role}
      aria-disabled={blocked() ? "true" : rest["aria-disabled"]}
      data-link=""
      data-state={state()}
      data-complete={state() === "complete" ? "" : undefined}
      data-current={state() === "current" ? "" : undefined}
      data-incomplete={state() === "incomplete" ? "" : undefined}
      data-locked={disabled === true ? "" : undefined}
      aria-current={state() === "current" ? "step" : undefined}
    >
      {children}
      <Status />
    </a>
  );
}

function Indicator({ children, ...rest }: StepsIndicatorProps) {
  const item = useItem("Indicator");
  const state = () => item.state();
  return (
    <span
      {...rest}
      aria-hidden="true"
      data-indicator=""
      data-step={String(item.index() + 1)}
      data-state={state()}
      data-complete={state() === "complete" ? "" : undefined}
      data-current={state() === "current" ? "" : undefined}
      data-incomplete={state() === "incomplete" ? "" : undefined}
    >
      {children}
    </span>
  );
}

function Title({ children, ...rest }: StepsTitleProps) {
  useSteps("Title");
  return (
    <span {...rest} data-title="">
      {children}
    </span>
  );
}

function Description({ children, ...rest }: StepsDescriptionProps) {
  useSteps("Description");
  return (
    <span {...rest} data-description="">
      {children}
    </span>
  );
}

function Separator({ children, ...rest }: StepsSeparatorProps) {
  const steps = useSteps("Separator");
  const item = useItem("Separator");
  const state = () => item.state();
  return (
    <span
      {...rest}
      aria-hidden="true"
      data-separator=""
      data-orientation={steps.orientation()}
      data-state={state()}
      data-complete={state() === "complete" ? "" : undefined}
      data-current={state() === "current" ? "" : undefined}
      data-incomplete={state() === "incomplete" ? "" : undefined}
    >
      {children}
    </span>
  );
}

function Content({ index, children, ...rest }: StepsContentProps) {
  const steps = useSteps("Content");
  const item = useContext(ItemContext);
  const allocated = untrack(() => (item ? undefined : steps.allocateContentIndex()));
  const resolvedIndex = () => (index !== undefined ? index : item ? item.index() : allocated!);
  const state = () => stateOf(resolvedIndex(), steps.step());
  return (
    <div
      {...rest}
      data-content=""
      data-index={resolvedIndex()}
      data-state={state()}
      data-complete={state() === "complete" ? "" : undefined}
      data-current={state() === "current" ? "" : undefined}
      data-incomplete={state() === "incomplete" ? "" : undefined}
      hidden={steps.step() !== resolvedIndex() || undefined}
    >
      {children}
    </div>
  );
}

function CompletedContent({ children, ...rest }: StepsCompletedContentProps) {
  const steps = useSteps("CompletedContent");
  const visible = () => {
    const total = steps.count();
    return total > 0 && steps.step() >= total;
  };
  return (
    <div {...rest} data-completed-content="" hidden={!visible() || undefined}>
      {children}
    </div>
  );
}

function PrevTrigger({ children, disabled, ...rest }: StepsPrevTriggerProps) {
  const steps = useSteps("PrevTrigger");
  const custom = () => hasCustomButtonLabel(rest);
  const label = () =>
    !custom() && children === undefined ? stepsLabels(steps.lang()).previous : undefined;
  return (
    <button
      type="button"
      {...rest}
      data-prev=""
      data-locked={disabled === true ? "" : undefined}
      data-custom-label={custom() ? "" : undefined}
      aria-label={rest["aria-label"] ?? label()}
      disabled={disabled}
      aria-disabled={steps.step() <= 0 ? "true" : undefined}
    >
      {children}
    </button>
  );
}

function NextTrigger({ children, disabled, ...rest }: StepsNextTriggerProps) {
  const steps = useSteps("NextTrigger");
  const custom = () => hasCustomButtonLabel(rest);
  const label = () =>
    !custom() && children === undefined ? stepsLabels(steps.lang()).next : undefined;
  const atEnd = () => {
    const total = steps.count();
    return total > 0 && steps.step() >= total;
  };
  return (
    <button
      type="button"
      {...rest}
      data-next=""
      data-locked={disabled === true ? "" : undefined}
      data-custom-label={custom() ? "" : undefined}
      aria-label={rest["aria-label"] ?? label()}
      disabled={disabled}
      aria-disabled={atEnd() ? "true" : undefined}
    >
      {children}
    </button>
  );
}

/**
 * A horizontal or vertical multi-step progress and wizard primitive (`<lu-steps>`). Uses a
 * semantic ordered list (`<ol role="list">`) with `aria-current="step"` on the active step and
 * localized visually-hidden `"Completed"` status on finished steps. Supports interactive client
 * wizards (`Steps.Trigger`, `Steps.Content`, `Steps.CompletedContent`, `Steps.PrevTrigger`,
 * `Steps.NextTrigger`), multi-page routed links (`Steps.Link`), progress-only trackers, `linear`
 * progression, and both vertical sidebar and nested-item layouts.
 *
 * @example
 * <Steps.Root defaultStep={0} class="lu-steps">
 *   <Steps.List>
 *     <Steps.Item>
 *       <Steps.Trigger>
 *         <Steps.Indicator />
 *         <Steps.Title>Account</Steps.Title>
 *       </Steps.Trigger>
 *       <Steps.Separator />
 *     </Steps.Item>
 *     <Steps.Item>
 *       <Steps.Trigger>
 *         <Steps.Indicator />
 *         <Steps.Title>Review</Steps.Title>
 *       </Steps.Trigger>
 *     </Steps.Item>
 *   </Steps.List>
 *   <Steps.Content>Account details</Steps.Content>
 *   <Steps.Content>Confirm and submit</Steps.Content>
 *   <Steps.CompletedContent>All done!</Steps.CompletedContent>
 *   <div>
 *     <Steps.PrevTrigger>Back</Steps.PrevTrigger>
 *     <Steps.NextTrigger>Next</Steps.NextTrigger>
 *   </div>
 * </Steps.Root>
 */
export const Steps = {
  Root,
  List,
  Item,
  Trigger,
  Link,
  Indicator,
  Title,
  Description,
  Separator,
  Content,
  CompletedContent,
  PrevTrigger,
  NextTrigger,
};
