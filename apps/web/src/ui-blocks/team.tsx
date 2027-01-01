/// <reference types="vite/client" />

import { Alert } from "../../../../packages/ui/themed/alert.tsx";
import { Avatar } from "../../../../packages/ui/themed/avatar.tsx";
import { Badge } from "../../../../packages/ui/themed/badge.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { Card } from "../../../../packages/ui/themed/card.tsx";
import { Checkbox } from "../../../../packages/ui/themed/checkbox.tsx";
import { Combobox } from "../../../../packages/ui/themed/combobox.tsx";
import { Dialog } from "../../../../packages/ui/themed/dialog.tsx";
import { Input } from "../../../../packages/ui/themed/input.tsx";
import { InputGroup } from "../../../../packages/ui/themed/input-group.tsx";
import { Label } from "../../../../packages/ui/themed/label.tsx";
import { Pagination } from "../../../../packages/ui/themed/pagination.tsx";
import { PreviewCard } from "../../../../packages/ui/themed/preview-card.tsx";
import { Select } from "../../../../packages/ui/themed/select.tsx";
import { Toast } from "../../../../packages/ui/themed/toast.tsx";
import "./team.css";
import script from "./team.js?raw";

const directory = [
  { name: "Mara Chen", job: "Label manager", role: "Owner" },
  { name: "Ellis Ford", job: "Producer", role: "Editor" },
  { name: "Inez Costa", job: "Art director", role: "Editor" },
  { name: "Jon Bell", job: "Press officer", role: "Viewer" },
  { name: "Nia Wells", job: "Tour manager", role: "Viewer" },
  { name: "Theo Roy", job: "Audio engineer", role: "Editor" },
  { name: "Ava Stone", job: "Photographer", role: "" },
  { name: "Sol Reed", job: "Composer", role: "" },
];
const pageSize = 4;
const count = directory.filter((person) => person.role).length;

function Role({ name, role }: { name: string; role: string }) {
  return (
    <Select.Root aria-label={name} defaultValue={role || "Viewer"}>
      <Select.Item value="Viewer">Viewer</Select.Item>
      <Select.Item value="Editor">Editor</Select.Item>
      <Select.Item value="Admin">Admin</Select.Item>
    </Select.Root>
  );
}

export function Team({ id }: { id: string }) {
  return (
    <section id={id} data-team="" data-size={pageSize} aria-labelledby={id + "-team"}>
      <Card.Root>
        <Card.Header>
          <div>
            <Card.Title id={id + "-team"}>Team members</Card.Title>
            <Card.Description>
              Northline Records · <span data-count="">{count} members</span>
            </Card.Description>
          </div>
          <Dialog.Root>
            <Dialog.Trigger variant="primary" data-invite="">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <path d="M8 2v12M2 8h12" stroke="currentColor" stroke-width="1.5" />
              </svg>
              Invite member
            </Dialog.Trigger>
            <Dialog.Popup>
              <Dialog.Title>Invite a member</Dialog.Title>
              <Dialog.Description>
                Choose a contact from the demo directory. No email will be sent.
              </Dialog.Description>
              <form method="dialog">
                <Combobox.Root name="person" required>
                  <Combobox.Label>Contact</Combobox.Label>
                  <Combobox.Input placeholder="Find a contact" />
                  <Combobox.Clear aria-label="Clear contact" />
                  <Combobox.Trigger aria-label="Show contacts" />
                  <Combobox.Popup>
                    <Combobox.List>
                      {directory
                        .filter(({ role }) => role !== "Owner")
                        .toSorted((a, b) => Number(!!a.role) - Number(!!b.role))
                        .map(({ name, role }) => (
                          <Combobox.Item value={name} disabled={!!role}>
                            {name}
                          </Combobox.Item>
                        ))}
                    </Combobox.List>
                    <Combobox.Empty>No matching contacts</Combobox.Empty>
                  </Combobox.Popup>
                </Combobox.Root>
                <label>
                  Role <Role name="Role" role="Viewer" />
                </label>
                <Label>
                  <Checkbox.Root name="demos" /> Include unreleased tracks
                </Label>
                <footer role="none">
                  <Dialog.Close>Cancel</Dialog.Close>
                  <Button type="submit" variant="primary">
                    Invite
                  </Button>
                </footer>
              </form>
            </Dialog.Popup>
          </Dialog.Root>
        </Card.Header>
        <Card.Content>
          <div class="team-tools">
            <InputGroup.Root>
              <InputGroup.Addon align="inline-start">
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1.5"
                  aria-hidden="true"
                >
                  <circle cx="6.75" cy="6.75" r="4.75" />
                  <path d="m10 10 4 4" />
                </svg>
              </InputGroup.Addon>
              <Input type="search" aria-label="Search members" placeholder="Search members" />
            </InputGroup.Root>
            <PreviewCard.Root>
              <PreviewCard.Trigger href={"#" + id + "-roles"}>Role guide</PreviewCard.Trigger>
              <PreviewCard.Popup align="end">
                Viewers can listen, editors can update releases and admins can also manage the team.
              </PreviewCard.Popup>
            </PreviewCard.Root>
          </div>
          <ul class="team-list" aria-label="Team members">
            {directory.map(({ name, job, role }, index) => (
              <li data-member={name} data-role={role} hidden={index >= pageSize}>
                <Avatar.Root aria-hidden="true">
                  <Avatar.Fallback>
                    {name
                      .split(" ")
                      .map((word) => word[0])
                      .join("")}
                  </Avatar.Fallback>
                </Avatar.Root>
                <div>
                  <strong>{name}</strong>
                  <div class="team-job">
                    {job}
                    <span hidden data-demos="">
                      {" "}
                      · Demos
                    </span>
                  </div>
                </div>
                {role === "Owner" ? (
                  <Badge variant="secondary">Owner</Badge>
                ) : (
                  <div class="team-actions">
                    <Role name={"Role for " + name} role={role} />
                    <Dialog.Root role="alertdialog">
                      <Dialog.Trigger aria-label={"Remove " + name}>
                        <svg
                          viewBox="0 0 16 16"
                          width="16"
                          height="16"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.5"
                          stroke-linejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M1 4h14M6 4V2h4v2M3 4l1 10h8l1-10M6.5 6v6m3-6v6" />
                        </svg>
                      </Dialog.Trigger>
                      <Dialog.Popup>
                        <Dialog.Title>Remove {name}?</Dialog.Title>
                        <Dialog.Description>
                          Their credits will stay on published releases.
                        </Dialog.Description>
                        <Alert.Root variant="warning" live="off">
                          <Alert.Title>Access ends immediately</Alert.Title>
                          <Alert.Description>
                            They will lose access to the Northline Records catalogue.
                          </Alert.Description>
                        </Alert.Root>
                        <footer role="none">
                          <Dialog.Close>Cancel</Dialog.Close>
                          <Button type="button" variant="destructive" data-remove="">
                            Remove member
                          </Button>
                        </footer>
                      </Dialog.Popup>
                    </Dialog.Root>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div class="team-empty" hidden>
            <strong>No matching members</strong>
            <Button type="button" variant="secondary">
              Clear search
            </Button>
          </div>
          <div class="team-pages">
            <span role="status">
              1–{pageSize} of {count}
            </span>
            <Pagination.Root aria-label="Member pages">
              <Pagination.List>
                {Array.from({ length: Math.ceil(directory.length / pageSize) }, (_, index) => (
                  <Pagination.Item hidden={index * pageSize >= count}>
                    <Pagination.Link active={index === 0}>{index + 1}</Pagination.Link>
                  </Pagination.Item>
                ))}
              </Pagination.List>
            </Pagination.Root>
          </div>
          <details>
            <summary id={id + "-roles"}>Role permissions</summary>
            Viewers can listen to the catalogue. Editors can also update releases and artwork.
            Admins can invite or remove members and change roles. Only the owner can transfer the
            label.
          </details>
        </Card.Content>
      </Card.Root>
      <Toast.Viewport class="team-notices" />
      <template>
        <Toast.Root toast={{ title: "Team updated" }}>
          <Toast.Title />
          <Toast.Close aria-label="Dismiss update" />
        </Toast.Root>
      </template>
      <script innerHTML={script} />
    </section>
  );
}
