/// <reference types="vite/client" />

import { Alert } from "../../../../packages/ui/themed/alert.tsx";
import { Autocomplete } from "../../../../packages/ui/themed/autocomplete.tsx";
import { Badge } from "../../../../packages/ui/themed/badge.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { NumberField } from "../../../../packages/ui/themed/number-field.tsx";
import { Select } from "../../../../packages/ui/themed/select.tsx";
import { Steps } from "../../../../packages/ui/themed/steps.tsx";
import "./checkout.css";
import script from "./checkout.js?raw";

const addresses = [
  "Studio A, 24 Signal Street, Bristol",
  "Northline Records, 8 Kite Lane, London",
  "Tour office, 15 Echo Quay, Liverpool",
];

export function Checkout({ id }: { id: string }) {
  return (
    <section data-checkout="" aria-labelledby={id + "-checkout"}>
      <div class="order-row">
        <h2 id={id + "-checkout"}>Record shop</h2>
        <Badge variant="secondary">Demo checkout</Badge>
      </div>
      <Steps.Root defaultStep={0} linear>
        <Steps.List aria-label="Checkout progress">
          <Steps.Item>
            <Steps.Indicator />
            <Steps.Title>Delivery</Steps.Title>
            <Steps.Separator />
          </Steps.Item>
          <Steps.Item>
            <Steps.Indicator />
            <Steps.Title>Review</Steps.Title>
          </Steps.Item>
        </Steps.List>
        <div class="order-row">
          <div class="order-product">
            <div class="order-sleeve" aria-hidden="true">
              <svg viewBox="0 0 96 96" fill="none" stroke="currentColor">
                {Array.from({ length: 14 }, (_, i) => (
                  <ellipse cx="48" cy="48" rx="43" ry="15" transform={`rotate(${i * 13} 48 48)`} />
                ))}
                <circle cx="48" cy="48" r="4" fill="currentColor" />
              </svg>
            </div>
            <div>
              <strong>Slow Orbit</strong>
              <p>Mira Vale · 12″ LP</p>
              <p>£24.00 each</p>
            </div>
          </div>
          <NumberField.Root
            id={id + "-copies"}
            defaultValue={1}
            min={1}
            max={5}
            step={1}
            smallStep={1}
            required
          >
            <label for={id + "-copies"}>Copies (1–5)</label>
            <NumberField.Group>
              <NumberField.Decrement aria-label="Remove a copy" />
              <NumberField.Input aria-describedby={id + "-order-error"} />
              <NumberField.Increment aria-label="Add a copy" />
            </NumberField.Group>
          </NumberField.Root>
          <strong data-copies="" hidden />
        </div>
        <Steps.Content>
          <div class="order-options">
            <Autocomplete.Root openOnInputClick>
              <Autocomplete.Label>Shipping address</Autocomplete.Label>
              <Autocomplete.Input
                placeholder="Find a saved address"
                autocomplete="off"
                aria-describedby={id + "-order-error"}
              />
              <Autocomplete.Trigger aria-label="Show saved addresses" />
              <Autocomplete.Popup>
                <Autocomplete.List>
                  {addresses.map((address) => (
                    <Autocomplete.Item value={address}>{address}</Autocomplete.Item>
                  ))}
                </Autocomplete.List>
                <Autocomplete.Empty>No saved addresses match.</Autocomplete.Empty>
              </Autocomplete.Popup>
            </Autocomplete.Root>
            <div class="order-delivery">
              <label for={id + "-delivery"}>Delivery speed</label>
              <Select.Root id={id + "-delivery"} defaultValue="4">
                <Select.Item value="4">Standard · 3–5 days</Select.Item>
                <Select.Item value="9">Express · Next day</Select.Item>
              </Select.Root>
            </div>
          </div>
          <p role="alert" hidden id={id + "-order-error"} />
        </Steps.Content>
        <Steps.Content>
          <h3 tabindex={-1}>Review delivery</h3>
          <p data-address="" />
          <p data-speed="" />
        </Steps.Content>
        <dl aria-live="polite">
          <div class="order-row">
            <dt>Records</dt>
            <dd data-subtotal="">£24.00</dd>
          </div>
          <div class="order-row">
            <dt>Shipping</dt>
            <dd data-shipping="">£4.00</dd>
          </div>
          <div class="order-row">
            <dt>Total</dt>
            <dd data-total="">£28.00</dd>
          </div>
        </dl>
        <Button type="button" variant="primary" data-review="">
          Review order
        </Button>
        <div data-review-actions="" hidden>
          <Alert.Root variant="info" live="off">
            <Alert.Title>Preview only</Alert.Title>
            <Alert.Description>No order has been placed or payment taken.</Alert.Description>
          </Alert.Root>
          <Button type="button" variant="secondary" data-edit="">
            Edit order
          </Button>
        </div>
      </Steps.Root>
      <script innerHTML={script} />
    </section>
  );
}
