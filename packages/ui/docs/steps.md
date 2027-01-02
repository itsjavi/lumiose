# Steps

> Steps shows where someone is in a sequence. Use it for a wizard, links between pages or a read-only progress tracker.

## Examples

```sh
npx lumiose ui add steps
```

```tsx check
import { Steps } from "#/components/ui/steps.tsx";

export function AccountSetupSteps() {
  return (
    <Steps.Root defaultStep={0}>
      <Steps.List aria-label="Account setup">
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Account</Steps.Title>
          </Steps.Trigger>
          <Steps.Separator />
        </Steps.Item>
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Workspace</Steps.Title>
          </Steps.Trigger>
          <Steps.Separator />
        </Steps.Item>
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Confirm</Steps.Title>
          </Steps.Trigger>
        </Steps.Item>
      </Steps.List>

      <Steps.Content>Choose an email and password for your account.</Steps.Content>
      <Steps.Content>Name your workspace and pick a default region.</Steps.Content>
      <Steps.Content>Review your details before creating the project.</Steps.Content>
      <Steps.CompletedContent>
        Account setup complete. Your workspace is ready.
      </Steps.CompletedContent>

      <div style={{ display: "flex", gap: "0.5rem" }}>
        <Steps.PrevTrigger>Back</Steps.PrevTrigger>
        <Steps.NextTrigger>Continue</Steps.NextTrigger>
      </div>
    </Steps.Root>
  );
}
```

### Show each panel beside its step

With `orientation="vertical"`, put `Content` inside each `Item` to open it next to the connector.

```tsx check
import { Steps } from "#/components/ui/steps.tsx";

export function VerticalDeploymentSteps() {
  return (
    <Steps.Root defaultStep={1} orientation="vertical">
      <Steps.List aria-label="Deployment checklist">
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Connect repo</Steps.Title>
            <Steps.Description>GitHub repository linked</Steps.Description>
          </Steps.Trigger>
          <Steps.Separator />
          <Steps.Content>Repository webhook and branch protection are active.</Steps.Content>
        </Steps.Item>
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Configure env</Steps.Title>
            <Steps.Description>Runtime secrets and URLs</Steps.Description>
          </Steps.Trigger>
          <Steps.Separator />
          <Steps.Content>Add your database URL and session secret before deploying.</Steps.Content>
        </Steps.Item>
        <Steps.Item>
          <Steps.Trigger>
            <Steps.Indicator />
            <Steps.Title>Deploy</Steps.Title>
            <Steps.Description>Promote to production</Steps.Description>
          </Steps.Trigger>
          <Steps.Content>
            Trigger the first production build and verify health checks.
          </Steps.Content>
        </Steps.Item>
      </Steps.List>
    </Steps.Root>
  );
}
```

## Anatomy

```tsx
<Steps.Root defaultStep={0}>
  <Steps.List>
    <Steps.Item>
      <Steps.Trigger>
        <Steps.Indicator />
        <Steps.Title>Account</Steps.Title>
        <Steps.Description>Email and password</Steps.Description>
      </Steps.Trigger>
      <Steps.Separator />
    </Steps.Item>
  </Steps.List>
  <Steps.Content>Account details</Steps.Content>
  <Steps.CompletedContent>All steps complete</Steps.CompletedContent>
  <Steps.PrevTrigger>Back</Steps.PrevTrigger>
  <Steps.NextTrigger>Next</Steps.NextTrigger>
</Steps.Root>
```

| Part               | Renders                                                                                                           |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- |
| `Root`             | `<lu-steps>`, managing step state (`0..count`), `data-orientation`, `data-linear`, and `data-complete`.           |
| `List`             | `<ol role="list" data-list>` preserving ordered-list semantics across browsers (never `role="tablist"`).          |
| `Item`             | `<li data-item data-index="…">` with `data-complete`, `data-current`, or `data-incomplete`.                       |
| `Trigger`          | `<button type="button" data-trigger>` with `aria-current="step"` and visually-hidden `"Completed"` status.        |
| `Link`             | `<a data-link>` for multi-page routed steppers; navigates with zero JS and carries `aria-current="step"`.         |
| `Indicator`        | `<span data-indicator aria-hidden="true">` showing the 1-based step number or `--lu-icon-check` when empty.       |
| `Title`            | `<span data-title>` for the step's primary label.                                                                 |
| `Description`      | `<span data-description>` for a secondary step subtitle.                                                          |
| `Separator`        | `<span data-separator aria-hidden="true">` connector line reflecting its item’s state.                            |
| `Content`          | `<div data-content>` visible when `step === index`, `hidden` otherwise (sibling of `List` or inside `Item`).      |
| `CompletedContent` | `<div data-completed-content>` visible when all steps are finished (`step === count`), `hidden` otherwise.        |
| `PrevTrigger`      | `<button type="button" data-prev>` stepping back, `aria-disabled` at step `0`, localized `"Previous"` when empty. |
| `NextTrigger`      | `<button type="button" data-next>` stepping forward, `aria-disabled` at `count`, localized `"Next"` when empty.   |

## Headless

```ts
import { Steps } from "@lumiose/ui"; // or "@lumiose/ui/steps"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/steps.css` in `lu.core` protects `[hidden]` with `display: none !important`,
visually hides `[data-sr-status]` and numbers empty indicators with `attr(data-step)`.

Style `Root` with `class`, `[data-orientation]` and `[data-linear]`.

- `[data-item]`, `[data-trigger]`, `[data-link]`, `[data-indicator]`, `[data-separator]` and
  `[data-content]` each carry one of `[data-complete]`, `[data-current]` and `[data-incomplete]`.
- Target the other parts with `[data-list]`, `[data-title]`, `[data-description]`,
  `[data-completed-content]`, `[data-prev]` and `[data-next]`.

The [theme](themed-components.md#import-uicss) uses `lu-steps` on `Root` to distinguish all three even in monochrome and forced colours.

- Completed indicators use `--lu-icon-check` and `--lu-selection-foreground` on `--lu-selection`.
- Current steps have a 2px `--lu-selection` frame and bold text. Incomplete steps use a 1px frame
  and `--lu-muted-foreground` at 4.5:1 or better, without opacity.
- Horizontal lists wrap down to 320px. Vertical connectors stretch under indicators
  beside nested panels. With panels beside `List`, a sidebar appears from 36rem.
- Links and triggers have 36×36px minimum targets. `--lu-icon-chevron-right` mirrors in RTL and uses
  `forced-color-adjust: none` in forced colours.

## Keyboard and focus

- Left and Right move focus horizontally (reversed in RTL), Up and Down vertically.
  Home and End reach the first and last enabled step. Movement skips disabled controls,
  including those blocked by `linear`, without activating a step.
- Enter follows a link. Enter or Space presses a trigger. Previous at the start and Next
  after completion stay focusable with `aria-disabled="true"` and do nothing.

On submit, [Field](field.md) opens the first invalid control's step before focusing it.
This updates `bind:step` and can move forward even with `linear`.
Use one form per step for separate validation or to work without JavaScript.

## Without JavaScript

Use `Steps.Link` for navigation across pages. Trackers show titles, numbers and checks.
`aria-current="step"` marks the active trigger, link or tracker item. Finished steps include
localized “Completed” text for screen readers.

Only the active panel is visible, or `CompletedContent` once all steps are complete. Step buttons and their contents,
Previous and Next stay hidden but keep their space until the [element](how-it-works.md#lu-steps) loads.

> **Browser support:**
>
> - **Custom elements, `:has()`, `attr()`, and CSS Grid/Flexbox**: every supported browser.
> - **RTL mirroring**: uses logical properties and `[dir="rtl"]` selectors without `:dir()`.

## Related

- [Tabs](tabs.md): tabbed panel switching following the WAI-ARIA tabs pattern.
- [Pagination](pagination.md): page-by-page navigation links and buttons.
- [Progress](progress.md): determinate and indeterminate progress bars.

## API

### Steps.Root

| Prop             | Type                         | Default        |                                                                                         |
| ---------------- | ---------------------------- | -------------- | --------------------------------------------------------------------------------------- |
| `step`           | `number`                     |                | Controlled 0-based active step (`0..count`). Pair with `onStepChange` or `bind:step`.   |
| `defaultStep`    | `number`                     | `0`            | Initial 0-based step when `step` is omitted.                                            |
| `bind:step`      | `Signal<number>`             |                | Two-way reactive binding standing in for `step` and `onStepChange`.                     |
| `count`          | `number`                     | derived        | Total step count. Auto-derived from rendered `Steps.Item` elements when omitted.        |
| `onStepChange`   | `(step: number) => void`     |                | Called when the active step changes.                                                    |
| `onStepComplete` | `() => void`                 |                | Called when the active step reaches `count`.                                            |
| `linear`         | `boolean`                    | `false`        | Blocks jumping forward past the current step; completed steps and Next/Prev still work. |
| `orientation`    | `"horizontal" \| "vertical"` | `"horizontal"` | Layout and arrow-key navigation axis (`data-orientation`).                              |
| `lang`           | `string`                     | page           | BCP 47 tag. Completion and navigation labels use the page's language by default.        |

### Steps.Item and Steps.Content

| Prop    | On   | Type     |                                                                                                        |
| ------- | ---- | -------- | ------------------------------------------------------------------------------------------------------ |
| `index` | both | `number` | 0-based step index. Auto-derived in render order (`0, 1, 2, …`), or inherited from `Item` when nested. |

### Steps.Link

Accepts every native `<a>` prop plus `disabled?: boolean`. When `disabled` (or blocked ahead in
`linear` mode), `href` is omitted and `role="link"` with `aria-disabled="true"` prevents
navigation without JavaScript.

### Steps.Indicator, Steps.PrevTrigger and Steps.NextTrigger

Empty indicators show a 1-based number (`data-step`) or a check when complete.
Empty navigation buttons show `--lu-icon-chevron-right` with localized “Previous” and “Next”
labels. Pass children to replace any of these defaults.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Trigger`, `PrevTrigger`, `NextTrigger` | — | A function that forwards props to the native button. |
| `nativeButton` | `Trigger`, `PrevTrigger`, `NextTrigger` | `true` | Set to `false` for a non-native button. Keyboard activation needs JavaScript. |
| `render` | `Link` | — | A function that forwards props to the native link. |
| `render` | `Indicator`, `Title`, `Description`, `Separator`, `Content`, `CompletedContent` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |
