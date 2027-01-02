import { expect, it } from "vitest";
import { Badge, type BadgeVariant } from "../themed/badge.tsx";
import { Button, type ButtonVariant } from "../themed/button.tsx";

import { Alert, type AlertVariant } from "../themed/alert.tsx";
import { Dialog } from "../themed/dialog.tsx";
import { Spinner, type SpinnerSize } from "../themed/spinner.tsx";
import { Progress, type ProgressVariant } from "../themed/progress.tsx";
import { Combobox } from "../themed/combobox.tsx";
import { Slider } from "../themed/slider.tsx";

// The type checker verifies these: `variant` takes only the looks the theme styles (TASK-663).
export function Typed() {
  const look: ButtonVariant = "primary";
  const alternative: ButtonVariant = "secondary";
  const tag: BadgeVariant = "secondary";
  const level: AlertVariant = "success";
  const size: SpinnerSize = "sm";
  const progress: ProgressVariant = "circle";
  return (
    <>
      <Badge render="a" href="/changes" variant="outline" />
      <Dialog.Title render="h4" />
      <Dialog.Trigger render={(p) => <button {...p} />} variant={look} />
      <Dialog.Trigger nativeButton={false} render={(p) => <div {...p} />} />
      {/* @ts-expect-error a native action needs a forwarding function */}
      <Dialog.Trigger render="a" />
      {/* @ts-expect-error a fixed native dialog keeps its element */}
      <Dialog.Popup render="div" />
      <Alert.Root variant={level} />
      <Spinner size={size} />
      <Progress.Root variant={progress} value={20} />
      <Dialog.Trigger variant={look} />
      <Dialog.Trigger variant={alternative} />
      <Dialog.Close variant={alternative} />
      <Combobox.Root multiple value={["one"]} onValueChange={(values) => values.join(",")} />
      <Slider.Root value={[10, 20]} onValueChange={(values) => values.join(",")} />
      {/* @ts-expect-error: triggers take Button variants */}
      <Dialog.Trigger variant="outline" />
      {/* @ts-expect-error: the default alert is info */}
      <Alert.Root variant="default" />
      {/* @ts-expect-error: the size is a theme value */}
      <Spinner size="large" />
      {/* @ts-expect-error: the plain progress bar takes no variant */}
      <Progress.Root variant="bar" value={20} />
      <Button variant={look}>Save</Button>
      <Badge variant={tag}>New</Badge>
      {/* @ts-expect-error: "danger" is not a Button variant */}
      <Button variant="danger">Delete</Button>
      {/* @ts-expect-error: the plain look is an omitted variant, not "default" */}
      <Button variant="default">Cancel</Button>
      {/* @ts-expect-error: "primary" is a Button variant, not a Badge one */}
      <Badge variant="primary">New</Badge>
    </>
  );
}

it("type-checks the themed variants", () => {
  expect(Typed).toBeTypeOf("function");
});
