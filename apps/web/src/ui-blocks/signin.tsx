/// <reference types="vite/client" />

import { Alert } from "../../../../packages/ui/themed/alert.tsx";
import { Badge } from "../../../../packages/ui/themed/badge.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { Card } from "../../../../packages/ui/themed/card.tsx";
import { Input } from "../../../../packages/ui/themed/input.tsx";
import { Label } from "../../../../packages/ui/themed/label.tsx";
import { OTPField } from "../../../../packages/ui/themed/otp-field.tsx";
import { PasswordField } from "../../../../packages/ui/themed/password-field.tsx";
import "./signin.css";
import script from "./signin.js?raw";

export function Signin({ id }: { id: string }) {
  return (
    <section id={id} data-signin="" aria-labelledby={id + "-signin"}>
      <Card.Root>
        <Card.Header>
          <div class="signin-brand">
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              aria-hidden="true"
            >
              <path d="M2 9v6m4-9v12m4-15v18m4-14v10m4-12v14m4-10v6" />
            </svg>
            Northline Records
            <Badge variant="secondary">Demo</Badge>
          </div>
          <Card.Title id={id + "-signin"}>Sign in</Card.Title>
          <Card.Description>
            Use only the sample details below. Nothing leaves this page.
          </Card.Description>
        </Card.Header>
        <Card.Content>
          <form method="dialog" autocomplete="off" novalidate>
            <div class="signin-field">
              <Label for={id + "-email"}>Demo account</Label>
              <Input id={id + "-email"} value="mara@example.com" readonly />
            </div>
            <div class="signin-field">
              <Label for={id + "-password"}>Demo password</Label>
              <PasswordField.Root id={id + "-password"} required>
                <PasswordField.Input autocomplete="off" aria-describedby={id + "-hint"} />
                <PasswordField.Toggle />
              </PasswordField.Root>
              <span id={id + "-hint"}>
                Use <code data-sample="">slow-orbit</code>
              </span>
            </div>
            <Alert.Root hidden live="assertive" variant="destructive">
              <Alert.Title>Enter the sample password.</Alert.Title>
            </Alert.Root>
            <Button type="submit" variant="primary">
              Continue
            </Button>
          </form>
          <form method="dialog" autocomplete="off" novalidate hidden>
            <div class="signin-field">
              <Label for={id + "-code"}>Verification code</Label>
              <OTPField.Root id={id + "-code"} length={6} required autoComplete="off">
                <OTPField.Input aria-describedby={id + "-demo-code"} />
                <OTPField.Slot />
                <OTPField.Slot />
                <OTPField.Slot />
                <OTPField.Slot />
                <OTPField.Slot />
                <OTPField.Slot />
              </OTPField.Root>
              <span id={id + "-demo-code"}>
                Use the demo code <code data-sample="">240619</code>
              </span>
            </div>
            <Alert.Root hidden live="assertive" variant="destructive">
              <Alert.Title>Use the demo code shown above.</Alert.Title>
            </Alert.Root>
            <Button type="submit" variant="primary">
              Verify code
            </Button>
            <Button type="button" variant="secondary">
              Back to password
            </Button>
          </form>
          <div class="signin-done" hidden>
            <Alert.Root variant="success">
              <Alert.Title>Signed in as Mara Chen</Alert.Title>
              <Alert.Description>
                Your demo session ends when you leave this page.
              </Alert.Description>
            </Alert.Root>
            <Button type="button" variant="secondary">
              Sign out
            </Button>
          </div>
        </Card.Content>
      </Card.Root>
      <script innerHTML={script} />
    </section>
  );
}
