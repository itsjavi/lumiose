/// <reference types="vite/client" />

import { Form } from "@lumiose/ui/form";
import { Accordion } from "../../../../packages/ui/themed/accordion.tsx";
import { Avatar } from "../../../../packages/ui/themed/avatar.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { Card } from "../../../../packages/ui/themed/card.tsx";
import { Checkbox } from "../../../../packages/ui/themed/checkbox.tsx";
import { CheckboxGroup } from "../../../../packages/ui/themed/checkbox-group.tsx";
import { Editable } from "../../../../packages/ui/themed/editable.tsx";
import { Field } from "../../../../packages/ui/themed/field.tsx";
import { Fieldset } from "../../../../packages/ui/themed/fieldset.tsx";
import { Label } from "../../../../packages/ui/themed/label.tsx";
import { Radio, RadioGroup } from "../../../../packages/ui/themed/radio-group.tsx";
import { Switch } from "../../../../packages/ui/themed/switch.tsx";
import { Textarea } from "../../../../packages/ui/themed/textarea.tsx";
import "./preferences.css";
import script from "./preferences.js?raw";

export function Preferences({ id }: { id: string }) {
  return (
    <section id={id} data-preferences="" aria-labelledby={id + "-account"}>
      <Form method="dialog" autocomplete="off" validationMode="onChange">
        <Card.Root>
          <Card.Header>
            <Avatar.Root aria-hidden="true">
              <Avatar.Fallback>
                <span data-initials="">MC</span>
              </Avatar.Fallback>
            </Avatar.Root>
            <div>
              <Card.Title id={id + "-account"}>Account &amp; notifications</Card.Title>
              <Card.Description>Northline Records</Card.Description>
            </div>
          </Card.Header>
          <Card.Content class="pref-columns">
            <Fieldset.Root>
              <Fieldset.Legend>Profile</Fieldset.Legend>
              <Editable.Root
                name="display"
                defaultValue="Mara Chen"
                placeholder="Add a display name"
                maxLength={50}
              >
                <Editable.Label>Display name</Editable.Label>
                <Editable.Area>
                  <Editable.Preview />
                  <Editable.Input autocomplete="off" />
                </Editable.Area>
                <Editable.Control>
                  <Editable.EditTrigger aria-label="Edit display name" />
                  <Editable.SubmitTrigger aria-label="Apply display name" />
                  <Editable.CancelTrigger aria-label="Cancel name edit" />
                </Editable.Control>
              </Editable.Root>
              <Field.Root name="email">
                <Field.Label>Email address</Field.Label>
                <Field.Control type="email" required defaultValue="mara@example.com" />
                <Field.Error match="valueMissing">Enter a demo email address.</Field.Error>
                <Field.Error match="typeMismatch">
                  Use an address like mara@example.com.
                </Field.Error>
              </Field.Root>
              <Field.Root name="bio">
                <Field.Label>Team bio</Field.Label>
                <Textarea
                  rows={3}
                  maxlength={160}
                  defaultValue="I coordinate releases and look after the vinyl catalogue."
                />
                <Field.Description>Visible to your teammates.</Field.Description>
              </Field.Root>
            </Fieldset.Root>
            <Fieldset.Root>
              <Fieldset.Legend>Notifications</Fieldset.Legend>
              <Label class="pref-delivery">
                Email updates <Switch.Root name="updates" defaultChecked />
              </Label>
              <RadioGroup name="frequency" defaultValue="daily">
                <Fieldset.Legend>Delivery</Fieldset.Legend>
                <label>
                  <Radio.Root value="instant" /> As they happen
                </label>
                <label>
                  <Radio.Root value="daily" /> Daily digest
                </label>
                <label>
                  <Radio.Root value="weekly" /> Weekly roundup
                </label>
              </RadioGroup>
              <Accordion.Root defaultValue={["topics"]}>
                <Accordion.Item value="topics">
                  <Accordion.Header aria-level={4}>
                    <Accordion.Trigger>Update topics</Accordion.Trigger>
                  </Accordion.Header>
                  <Accordion.Panel>
                    <CheckboxGroup
                      name="topics"
                      aria-label="Update topics"
                      defaultValue={["reviews", "releases"]}
                    >
                      <label>
                        <Checkbox.Root value="reviews" /> Review requests
                      </label>
                      <label>
                        <Checkbox.Root value="releases" /> Release dates
                      </label>
                      <label>
                        <Checkbox.Root value="sales" /> Sales reports
                      </label>
                    </CheckboxGroup>
                  </Accordion.Panel>
                </Accordion.Item>
              </Accordion.Root>
            </Fieldset.Root>
          </Card.Content>
          <Card.Footer>
            <span role="status">Demo only. No emails sent.</span>
            <Button type="button" variant="secondary" disabled>
              Discard
            </Button>
            <Button type="submit" variant="primary">
              Save changes
            </Button>
          </Card.Footer>
        </Card.Root>
      </Form>
      <script innerHTML={script} />
    </section>
  );
}
