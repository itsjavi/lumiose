/// <reference types="vite/client" />

import { Badge } from "../../../../packages/ui/themed/badge.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { Clipboard } from "../../../../packages/ui/themed/clipboard.tsx";
import { InlineAutocomplete } from "../../../../packages/ui/themed/inline-autocomplete.tsx";
import { Input } from "../../../../packages/ui/themed/input.tsx";
import { Label } from "../../../../packages/ui/themed/label.tsx";
import { NavigationMenu } from "../../../../packages/ui/themed/navigation-menu.tsx";
import "./writing.css";
import script from "./writing.js?raw";

const title = "Finding a rhythm in the quiet";
const note =
  "Our first recording for Night Signals began on the last train home. Between stations, a loose window tapped out a steady beat. We rode past our stop to catch it on tape.";
const people = [
  ["@ellis", "Ellis Ford"],
  ["@inez", "Inez Costa"],
  ["@theo", "Theo Roy"],
] as const;
const pattern = `const bpm = 92;
const beat = 60 / bpm;
const taps = [0, 1.5, 2, 3.5];
const seconds = taps.map(t => t * beat);`;

export function Writing({ id }: { id: string }) {
  return (
    <section data-writing="" aria-label="Studio notes">
      <div class="notes-row">
        <h2>Studio notes</h2>
        <NavigationMenu.Root aria-label="Studio notes sections">
          <NavigationMenu.List>
            <NavigationMenu.Item>
              <NavigationMenu.Trigger>
                Jump to <NavigationMenu.Icon />
              </NavigationMenu.Trigger>
              <NavigationMenu.Content>
                <ul>
                  <li>
                    <NavigationMenu.Link href={"#" + id + "-story"}>
                      Release note
                    </NavigationMenu.Link>
                  </li>
                  <li>
                    <NavigationMenu.Link href={"#" + id + "-loop"}>
                      Building the loop
                    </NavigationMenu.Link>
                  </li>
                  <li>
                    <NavigationMenu.Link href={"#" + id + "-code"}>Timing code</NavigationMenu.Link>
                  </li>
                </ul>
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          </NavigationMenu.List>
        </NavigationMenu.Root>
      </div>
      <div class="notes-body">
        <div class="notes-editor">
          <Label for={id + "-headline"}>Headline</Label>
          <Input id={id + "-headline"} defaultValue={title} maxlength={90} required />
          <Label for={id + "-note"}>Release note</Label>
          <InlineAutocomplete.Root triggers={["@"]}>
            <InlineAutocomplete.Textarea
              id={id + "-note"}
              rows={8}
              defaultValue={note}
              maxlength={1600}
              aria-describedby={id + "-mention"}
              required
            />
            <InlineAutocomplete.Popup>
              <InlineAutocomplete.List>
                <InlineAutocomplete.Group trigger="@">
                  <InlineAutocomplete.GroupLabel>Northline Records</InlineAutocomplete.GroupLabel>
                  {people.map(([handle, name]) => (
                    <InlineAutocomplete.Item value={handle}>
                      {name} {handle}
                    </InlineAutocomplete.Item>
                  ))}
                </InlineAutocomplete.Group>
              </InlineAutocomplete.List>
              <InlineAutocomplete.Empty>No teammates found.</InlineAutocomplete.Empty>
            </InlineAutocomplete.Popup>
          </InlineAutocomplete.Root>
          <div class="notes-row">
            <span id={id + "-mention"}>Type @ to mention a teammate.</span>
            <span data-words="">{note.split(" ").length} words</span>
          </div>
          <p role="alert" hidden />
          <Button type="button" variant="primary" data-preview="">
            Preview article
          </Button>
        </div>
        <div class="notes-page">
          <div class="notes-row">
            <Badge variant="secondary">Night Signals</Badge>
            <Button type="button" variant="secondary" data-edit="" hidden>
              Edit note
            </Button>
          </div>
          <article class="lu-prose">
            <h2 id={id + "-story"} tabindex={-1}>
              {title}
            </h2>
            <p data-note="">{note}</p>
            <blockquote>
              “Keep the doors closing. That’s our snare.” <cite>— Niko Lane</cite>
            </blockquote>
            <h3 id={id + "-loop"} tabindex={-1}>
              Building the loop
            </h3>
            <p>
              We cut the recording into <strong>four beats</strong> at <code>92 BPM</code>. Listen
              to the first eight bars of <em>Night Signals</em> in headphones.
            </p>
            <ul>
              <li>The window rattles just to the left of centre.</li>
              <li>The station bell drops an octave on the right.</li>
              <li>The hum of the overhead lines becomes the bass.</li>
            </ul>
            <h3 id={id + "-code"} tabindex={-1}>
              Timing code
            </h3>
            <p>
              These are the <a href={"#" + id + "-loop"}>loop</a> offsets in seconds.
            </p>
            <pre>
              <code id={id + "-sample"}>{pattern}</code>
            </pre>
          </article>
          <Clipboard.Root target={id + "-sample"}>
            <Clipboard.Trigger>
              <Clipboard.Indicator copied="Copied" failed="Copy failed">
                Copy code
              </Clipboard.Indicator>
            </Clipboard.Trigger>
          </Clipboard.Root>
        </div>
      </div>
      <script innerHTML={script} />
    </section>
  );
}
