/// <reference types="vite/client" />

import { Avatar } from "../../../../packages/ui/themed/avatar.tsx";
import { Badge } from "../../../../packages/ui/themed/badge.tsx";
import { Breadcrumb } from "../../../../packages/ui/themed/breadcrumb.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { Collapsible } from "../../../../packages/ui/themed/collapsible.tsx";
import { Command } from "../../../../packages/ui/themed/command.tsx";
import { Drawer } from "../../../../packages/ui/themed/drawer.tsx";
import { Field } from "../../../../packages/ui/themed/field.tsx";
import { Input } from "../../../../packages/ui/themed/input.tsx";
import { InputGroup } from "../../../../packages/ui/themed/input-group.tsx";
import { Kbd } from "../../../../packages/ui/themed/kbd.tsx";
import { Menu } from "../../../../packages/ui/themed/menu.tsx";
import { ScrollArea } from "../../../../packages/ui/themed/scroll-area.tsx";
import { Select } from "../../../../packages/ui/themed/select.tsx";
import { Separator } from "../../../../packages/ui/themed/separator.tsx";
import { Splitter } from "../../../../packages/ui/themed/splitter.tsx";
import { Table } from "../../../../packages/ui/themed/table.tsx";
import { Textarea } from "../../../../packages/ui/themed/textarea.tsx";
import { Tooltip } from "../../../../packages/ui/themed/tooltip.tsx";
import "./workspace.css";
import script from "./workspace.js?raw";

const releases = [
  {
    title: "Slow Orbit",
    artist: "Mira Vale",
    project: "Studio",
    date: "2027-02-05",
    status: "In review",
    notes: "Check the vinyl master against the digital mix.",
    art: "orbit",
  },
  {
    title: "Glass Houses",
    artist: "The Arches",
    project: "Singles",
    date: "2027-02-12",
    status: "Scheduled",
    notes: "Premiere the video with the radio edit.",
    art: "glass",
  },
  {
    title: "Night Signals",
    artist: "Niko Lane",
    project: "Sessions",
    date: "2027-02-19",
    status: "Draft",
    notes: "Waiting on the final take from Studio B.",
    art: "night",
  },
  {
    title: "Half Light",
    artist: "June Park",
    project: "Singles",
    date: "2027-02-26",
    status: "Scheduled",
    notes: "Send the instrumental to the sync team.",
    art: "sun",
  },
  {
    title: "The Crossing",
    artist: "The Arches",
    project: "Studio",
    date: "2027-03-05",
    status: "In review",
    notes: "Confirm the running order on side A.",
    art: "waves",
  },
  {
    title: "Tidal Pool",
    artist: "Mira Vale",
    project: "Sessions",
    date: "2027-03-12",
    status: "Draft",
    notes: "Add the live room credits to the liner notes.",
    art: "tide",
  },
  {
    title: "Palm Reader",
    artist: "Niko Lane",
    project: "Singles",
    date: "2027-03-19",
    status: "In review",
    notes: "Clear the sample before delivery.",
    art: "palm",
  },
  {
    title: "Soft Focus",
    artist: "June Park",
    project: "Studio",
    date: "2027-03-26",
    status: "Draft",
    notes: "Pick the cover from the contact sheet.",
    art: "fog",
  },
];
const first = releases[0]!;
const statuses = ["Draft", "In review", "Scheduled"];
const artists = [...new Set(releases.map((release) => release.artist))];
const projects = ["All releases", "Studio", "Singles", "Sessions"];

const icons = {
  logo: "M2 9v6m4-9v12m4-15v18m4-14v10m4-12v14m4-10v6",
  navigation: "M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Zm4 0v16",
  details: "M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Zm10 0v16",
  disc: "M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0Zm-7 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM6 12a6 6 0 0 1 6-6",
  folder: "M3 19V5q0-1 1-1h5l3 3h8q1 0 1 1v11q0 1-1 1H4q-1 0-1-1Z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6",
  filter: "M3 6h18M6 12h12m-9 6h6",
  close: "M6 6l12 12M6 18 18 6",
  jump: "M4 5l7 7-7 7m9-1h7",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d={icons[name]} />
    </svg>
  );
}

function Navigation() {
  return (
    <nav class="ws-nav" aria-label="Release library">
      <span class="ws-label">Projects</span>
      {projects.map((project, index) => (
        <Button type="button" data-view={project} aria-current={index === 0 ? "page" : undefined}>
          <Icon name={index === 0 ? "disc" : "folder"} />
          {project}
          <span class="ws-count">
            {index === 0 ? releases.length : releases.filter((r) => r.project === project).length}
          </span>
        </Button>
      ))}
      <Separator />
      <Collapsible.Root defaultOpen>
        <Collapsible.Trigger class="ws-label">Artists</Collapsible.Trigger>
        <Collapsible.Panel>
          {artists.map((artist) => (
            <Button type="button" data-view={artist}>
              <Avatar.Root aria-hidden="true">
                <Avatar.Fallback>
                  {artist
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </Avatar.Fallback>
              </Avatar.Root>
              {artist}
            </Button>
          ))}
        </Collapsible.Panel>
      </Collapsible.Root>
    </nav>
  );
}

function Details() {
  return (
    <form class="ws-form" method="dialog" autocomplete="off">
      <div class="ws-art" data-cover={first.art} aria-hidden="true" />
      <div>
        <strong class="ws-selected">{first.title}</strong>
        <span class="ws-artist">{first.artist}</span>
      </div>
      <Field.Root name="title">
        <Field.Label>Release title</Field.Label>
        <Input defaultValue={first.title} required pattern=".*\S.*" maxlength={60} />
        <Field.Error>Enter a release title.</Field.Error>
      </Field.Root>
      <Field.Root name="status">
        <Field.Label>Status</Field.Label>
        <Select.Root defaultValue={first.status}>
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          {statuses.map((status) => (
            <Select.Item value={status}>{status}</Select.Item>
          ))}
        </Select.Root>
      </Field.Root>
      <Field.Root name="date">
        <Field.Label>Release date</Field.Label>
        <Input type="date" defaultValue={first.date} required />
        <Field.Error>Choose a release date.</Field.Error>
      </Field.Root>
      <Field.Root name="notes">
        <Field.Label>Production notes</Field.Label>
        <Textarea rows={2} defaultValue={first.notes} />
      </Field.Root>
      <div class="ws-actions">
        <Button type="button" data-cancel="" variant="secondary">
          Cancel
        </Button>
        <Button type="submit" variant="primary">
          Save changes
        </Button>
      </div>
      <span role="status" class="ws-message" />
    </form>
  );
}

function PanelToggle({ panel, id }: { panel: "navigation" | "details"; id: string }) {
  const navigation = () => panel === "navigation";
  return (
    <>
      <Splitter.CollapseTrigger
        class="lu-button ws-toggle"
        data-toggle={panel}
        panel={id + "-" + panel}
        aria-label={"Toggle " + panel}
        title={"Toggle " + panel}
      >
        <Icon name={panel} />
      </Splitter.CollapseTrigger>
      <Drawer.Root swipeDirection={navigation() ? "left" : "right"}>
        <Drawer.Trigger class="ws-open" aria-label={"Open " + panel} data-open={panel}>
          <Icon name={panel} />
        </Drawer.Trigger>
        <Drawer.Popup class="ws-drawer" data-drawer={panel}>
          <div class="ws-bar">
            <Drawer.Title>{navigation() ? "Navigation" : "Release details"}</Drawer.Title>
            <Drawer.Close aria-label={"Close " + panel}>
              <Icon name="close" />
            </Drawer.Close>
          </div>
          <Drawer.Content>{navigation() ? <Navigation /> : <Details />}</Drawer.Content>
        </Drawer.Popup>
      </Drawer.Root>
    </>
  );
}

function Header({ id }: { id: string }) {
  return (
    <div class="ws-bar ws-header">
      <PanelToggle id={id} panel="navigation" />
      <Breadcrumb.Root>
        <Breadcrumb.List>
          <Breadcrumb.Item>
            <button type="button" class="ws-brand" data-view="All releases">
              <Icon name="logo" />
              Northline<span> Records</span>
            </button>
          </Breadcrumb.Item>
          <Breadcrumb.Separator />
          <Breadcrumb.Item>
            <Breadcrumb.Page data-current-view="">All releases</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb.List>
      </Breadcrumb.Root>
      <Command.Root>
        <Command.Trigger aria-keyshortcuts="Control+k Meta+k" data-jump="">
          <Icon name="jump" />
          <span>Jump to release</span>
          <Kbd>Ctrl K</Kbd>
        </Command.Trigger>
        <Command.Popup align="end">
          <Command.Input aria-label="Find a release" placeholder="Find a release or artist…" />
          <Command.List aria-label="All releases">
            {releases.map((release) => (
              <Command.Item value={release.art} data-jump-to={release.art}>
                <span data-cover={release.art} aria-hidden="true" />
                <span class="ws-title">{release.title}</span>
                <span>{release.artist}</span>
              </Command.Item>
            ))}
          </Command.List>
          <Command.Empty>No matching releases.</Command.Empty>
        </Command.Popup>
      </Command.Root>
      <PanelToggle id={id} panel="details" />
    </div>
  );
}

function Catalogue() {
  return (
    <>
      <div class="ws-bar">
        <h2 class="lu-h4" data-heading="">
          Releases
        </h2>
        <Badge variant="secondary" data-total="">
          {releases.length}
        </Badge>
        <Menu.Root>
          <Menu.Trigger aria-label="Filter by status, All statuses">
            <Icon name="filter" />
            <span data-filter-label="">All statuses</span>
          </Menu.Trigger>
          <Menu.Popup align="end">
            <Menu.RadioGroup defaultValue="All statuses" aria-label="Status">
              {["All statuses", ...statuses].map((status) => (
                <Menu.RadioItem closeOnClick value={status} data-status={status}>
                  {status}
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Root>
      </div>
      <InputGroup.Root>
        <InputGroup.Addon align="inline-start">
          <Icon name="search" />
        </InputGroup.Addon>
        <Input
          type="search"
          aria-label="Search releases"
          placeholder="Search releases or artists…"
          autocomplete="off"
        />
        <InputGroup.Addon align="inline-end">
          <Tooltip.Root>
            <Tooltip.Trigger data-clear="" aria-label="Clear search">
              <Icon name="close" />
            </Tooltip.Trigger>
            <Tooltip.Popup>Clear search</Tooltip.Popup>
          </Tooltip.Root>
        </InputGroup.Addon>
      </InputGroup.Root>
      <ScrollArea.Root>
        <ScrollArea.Viewport aria-label="Release catalogue" role="region">
          <ScrollArea.Content>
            <Table.Root aria-label="Releases">
              <thead>
                <Table.Row>
                  <Table.Head scope="col">Release</Table.Head>
                  <Table.Head scope="col" class="ws-date">
                    Date
                  </Table.Head>
                  <Table.Head scope="col" align="end">
                    Status
                  </Table.Head>
                </Table.Row>
              </thead>
              <tbody>
                {releases.map((release) => (
                  <Table.Row selected={release === first} data-record={JSON.stringify(release)}>
                    <Table.Head scope="row">
                      <button type="button" class="ws-release" aria-pressed={release === first}>
                        <span data-cover={release.art} aria-hidden="true" />
                        <span>
                          <span class="ws-title">{release.title}</span>
                          <span class="ws-artist">{release.artist}</span>
                        </span>
                      </button>
                    </Table.Head>
                    <Table.Cell class="ws-date">
                      <time datetime={release.date}>
                        {new Date(release.date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          timeZone: "UTC",
                        })}
                      </time>
                    </Table.Cell>
                    <Table.Cell align="end">
                      <Badge
                        variant={
                          release.status === "Draft"
                            ? "outline"
                            : release.status === "In review"
                              ? "secondary"
                              : undefined
                        }
                      >
                        {release.status}
                      </Badge>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </tbody>
            </Table.Root>
            <div class="ws-empty" hidden>
              <strong>No matching releases</strong>
              <Button type="button" data-reset="">
                Clear filters
              </Button>
            </div>
          </ScrollArea.Content>
        </ScrollArea.Viewport>
        <ScrollArea.Scrollbar>
          <ScrollArea.Thumb />
        </ScrollArea.Scrollbar>
      </ScrollArea.Root>
    </>
  );
}

export function Workspace({ id }: { id: string }) {
  return (
    <section id={id} data-workspace="" aria-label="Northline Records">
      <Header id={id} />
      <Splitter.Root defaultSizes={[21, 49, 30]} step={2}>
        <Splitter.Panel
          id={id + "-navigation"}
          class="ws-side"
          collapsible
          minSize={18}
          maxSize={29}
        >
          <Navigation />
        </Splitter.Panel>
        <Splitter.ResizeTrigger aria-label="Resize navigation" />
        <Splitter.Panel id={id + "-releases"} class="ws-main" minSize={35}>
          <Catalogue />
        </Splitter.Panel>
        <Splitter.ResizeTrigger aria-label="Resize details" />
        <Splitter.Panel id={id + "-details"} class="ws-side" collapsible minSize={26} maxSize={40}>
          <h2 class="lu-h5">Release details</h2>
          <Details />
        </Splitter.Panel>
      </Splitter.Root>
      <script innerHTML={script} />
    </section>
  );
}
