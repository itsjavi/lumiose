# Steps

> Horizontal and vertical multi-step progress and wizard primitive. Renders a semantic ordered list (`<ol role="list">`) with `aria-current="step"` on the active step and localized visually-hidden `"Completed"` status on finished steps. Supports interactive client wizards, multi-page routed links (`Steps.Link`), progress-only trackers, `linear` enforcement, and both vertical sidebar and nested-item layouts.

## Examples

### Horizontal interactive wizard

Click step triggers or use Back and Next to advance through every step and reach
`Steps.CompletedContent`:

```tsx check
import { Steps } from "@lumiose/ui";

export function AccountSetupSteps() {
  return (
    <Steps.Root defaultStep={0} class="lu-steps">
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

### Vertical nested stepper

Set `orientation="vertical"` and place `Steps.Content` directly inside each `Steps.Item` so panels
open inline beside the vertical connector rail:

```tsx check
import { Steps } from "@lumiose/ui";

export function VerticalDeploymentSteps() {
  return (
    <Steps.Root defaultStep={1} orientation="vertical" class="lu-steps">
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

| Part               | Renders                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------ |
| `Root`             | `<lu-steps>`, managing step state (`0..count`), `data-orientation`, `data-linear`, and `data-complete`.      |
| `List`             | `<ol role="list" data-list>` preserving ordered-list semantics across browsers (never `role="tablist"`).     |
| `Item`             | `<li data-item data-index="…">` with `data-complete`, `data-current`, or `data-incomplete`.                  |
| `Trigger`          | `<button type="button" data-trigger>` with `aria-current="step"` and visually-hidden `"Completed"` status.   |
| `Link`             | `<a data-link>` for multi-page routed steppers; navigates with zero JS and carries `aria-current="step"`.    |
| `Indicator`        | `<span data-indicator aria-hidden="true">` showing the 1-based step number or `--lu-icon-check` when empty.  |
| `Title`            | `<span data-title>` for the step's primary label.                                                            |
| `Description`      | `<span data-description>` for a secondary step subtitle.                                                     |
| `Separator`        | `<span data-separator aria-hidden="true">` connector line reflecting its item’s state.                       |
| `Content`          | `<div data-content>` visible when `step === index`, `hidden` otherwise (sibling of `List` or inside `Item`). |
| `CompletedContent` | `<div data-completed-content>` visible when all steps are finished (`step === count`), `hidden` otherwise.   |
| `PrevTrigger`      | `<button type="button" data-prev>` stepping back, disabled at step `0`, localized `"Previous"` when empty.   |
| `NextTrigger`      | `<button type="button" data-next>` stepping forward, disabled at `count`, localized `"Next"` when empty.     |

## Headless

```ts
import { Steps } from "@lumiose/ui"; // or "@lumiose/ui/steps"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/steps.css` entry loads just this component's structural CSS.
For the optional default theme, see [Theming](theming.md).

**With the default theme**, put `lu-steps` on `Steps.Root`:

- **Three distinct states in monochrome and forced colours:** completed indicators fill with
  `--lu-primary` / `--lu-primary-foreground` and paint `--lu-icon-check`, current indicators draw a
  2px `--lu-primary` frame with bold labels, and incomplete indicators use a 1px frame with
  `--lu-muted-foreground` labels (`>= 4.5:1` contrast, never dimmed with `opacity`).
- **Horizontal and vertical layouts:** horizontal lists wrap cleanly down to `320px`. Vertical
  steppers align the connector rail directly under `Steps.Indicator`, stretching alongside open
  nested `Steps.Content`, or render a two-column sidebar layout (`>= 36rem`) when `Steps.Content`
  panels are siblings of `Steps.List`.
- **Target sizes and icons:** `Trigger`, `Link`, `PrevTrigger`, and `NextTrigger` keep at least
  `36×36px` targets. Empty `PrevTrigger` and `NextTrigger` buttons paint RTL-mirrored
  `--lu-icon-chevron-right` masks (`forced-color-adjust: none` in `forced-colors: active`).

**With your own CSS**, give `Steps.Root` a `class` and style it through its state attributes and
part hooks:

- `[data-orientation="horizontal" | "vertical"]`, `[data-linear]`, `[data-complete]`
- Exactly one of `[data-complete]`, `[data-current]`, and `[data-incomplete]` on `Item`, `Trigger`,
  `Link`, `Indicator`, `Separator`, and `Content`
- `[data-list]`, `[data-item]`, `[data-trigger]`, `[data-link]`, `[data-indicator]`,
  `[data-title]`, `[data-description]`, `[data-separator]`, `[data-content]`,
  `[data-completed-content]`, `[data-prev]`, `[data-next]`

`@lumiose/ui/steps.css` sits in `@layer lu.core`: it enforces `[hidden] { display: none !important; }`
so theme `display` rules never break panel hiding, visually hides `[data-sr-status]` for screen
readers, and paints `attr(data-step)` on empty `Steps.Indicator` slots.

## Keyboard and focus

- **Ordered list semantics:** `Steps.List` renders `<ol role="list">` rather than `role="tablist"`.
  Active steps carry `aria-current="step"` on `Steps.Trigger` / `Steps.Link` (or on `Steps.Item` in
  progress-only trackers), and completed steps include a localized visually-hidden `"Completed"`
  status span.
- **Arrow navigation:** `ArrowRight` / `ArrowLeft` (swapped in `[dir="rtl"]`) in horizontal mode,
  `ArrowDown` / `ArrowUp` in vertical mode, and `Home` / `End` move focus across enabled
  `Steps.Trigger` and `Steps.Link` controls, skipping disabled triggers in `linear` mode.
- **Activation:** `Enter` or `Space` activates a focused `Steps.Trigger`; `Enter` follows a focused
  `Steps.Link`. Moving focus never activates a step automatically.

At the first step, Previous stays focusable with `aria-disabled="true"`. Next does the
same when all steps are complete. Activating either button at its limit has no effect.

On submit, [Field](field.md) moves to the step containing the first invalid control
before focusing it. This updates `bind:step` and can move forward even with `linear`,
so a required control in a later step can be reached. For a wizard that validates one
step at a time or works without JavaScript, use a separate form for each step.

## Without JavaScript

The server marks the current step and includes localized completion text for screen readers.
Progress trackers show their numbers, checkmarks and titles. `Steps.Link` works as a native link.

`Steps.Trigger` (including its contents), `Steps.PrevTrigger` and `Steps.NextTrigger` stay hidden
but keep their space so the active panel stays in place when its script runs.
Only the active panel is visible, or `Steps.CompletedContent` when
all steps are complete. Use `Steps.Link` for a wizard that works without JavaScript.

The element `Root` renders, its properties and its DOM events, for scripts and other
frameworks: [How it works](how-it-works.md#lu-steps).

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
| `onStepChange`   | `(step: number) => void`     |                | Called when the active step changes (`stepchange` DOM event).                           |
| `onStepComplete` | `() => void`                 |                | Called when the active step reaches `count` (`stepcomplete` DOM event).                 |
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

Leave `Steps.Indicator` empty to render the 1-based step number (`data-step`) and switch to
`--lu-icon-check` on `data-complete`; pass custom children to override without overwriting. Leave
`Steps.PrevTrigger` or `Steps.NextTrigger` empty to paint RTL-mirrored `--lu-icon-chevron-right`
icons with localized `"Previous"` / `"Next"` `aria-label`s, or pass text children.
