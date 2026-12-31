import { Breadcrumb, Combobox, NumberField, PasswordField, Toast } from "@lumiose/ui";
import { Title } from "lumiose";
import { LocalisedLabels } from "../../../islands/LocalisedLabels.tsx";

export default function LocalisationPage() {
  return (
    <>
      <Title>Localisation</Title>
      <h1>Localisation</h1>
      <div class="grid">
        <section>
          <Breadcrumb.Root class="lu-breadcrumb">
            <Breadcrumb.List>
              <Breadcrumb.Item>
                <Breadcrumb.Page>Madrid</Breadcrumb.Page>
              </Breadcrumb.Item>
            </Breadcrumb.List>
          </Breadcrumb.Root>
          <NumberField.Root class="lu-number-field" defaultValue={1}>
            <NumberField.Group>
              <NumberField.Decrement />
              <NumberField.Input aria-label="Quantity" />
              <NumberField.Increment />
            </NumberField.Group>
          </NumberField.Root>
          <PasswordField.Root class="lu-password-field">
            <PasswordField.Input aria-label="Password" />
            <PasswordField.Toggle />
          </PasswordField.Root>
          <Combobox.Root class="lu-combobox" multiple defaultValue={["mad"]}>
            <Combobox.Chips />
            <Combobox.Input aria-label="Cities" />
            <Combobox.List>
              <Combobox.Item value="mad">Madrid</Combobox.Item>
            </Combobox.List>
          </Combobox.Root>
          <Toast.Viewport />
        </section>
        <LocalisedLabels client:load />
      </div>
    </>
  );
}
