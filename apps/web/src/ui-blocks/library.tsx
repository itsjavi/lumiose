/// <reference types="vite/client" />

import { Badge } from "../../../../packages/ui/themed/badge.tsx";
import { Button } from "../../../../packages/ui/themed/button.tsx";
import { ContextMenu } from "../../../../packages/ui/themed/context-menu.tsx";
import { FileUpload } from "../../../../packages/ui/themed/file-upload.tsx";
import { Meter } from "../../../../packages/ui/themed/meter.tsx";
import { Progress } from "../../../../packages/ui/themed/progress.tsx";
import { Spinner } from "../../../../packages/ui/themed/spinner.tsx";
import { Toggle } from "../../../../packages/ui/themed/toggle.tsx";
import { ToggleGroup } from "../../../../packages/ui/themed/toggle-group.tsx";
import { Toolbar } from "../../../../packages/ui/themed/toolbar.tsx";
import "./library.css";
import script from "./library.js?raw";

const samples = [
  { name: "Slow Orbit.png", art: "orbit", size: 2.4 },
  { name: "Half Light.jpg", art: "sun", size: 1.8 },
  { name: "Glass Houses.png", art: "glass", size: 2.3 },
];

export function Library({ id }: { id: string }) {
  return (
    <section data-library="" aria-labelledby={id + "-library"}>
      <h2 id={id + "-library"}>Artwork library</h2>
      <div class="art-stats">
        <Progress.Root value={1} max={3} getAriaValueText={() => "1 of 3 approved"}>
          <Progress.Label>Approved</Progress.Label>
          <Progress.Value>{() => "1 of 3"}</Progress.Value>
          <Progress.Track />
        </Progress.Root>
        <Meter.Root value={6.5} max={12} getAriaValueText={() => "6.5 of 12 MB used"}>
          <Meter.Label>Storage used</Meter.Label>
          <Meter.Value>{() => "6.5 of 12 MB"}</Meter.Value>
          <Meter.Track />
        </Meter.Root>
      </div>
      <div class="art-browser">
        <div class="art-files">
          <div class="art-list" role="group" aria-label="Artwork files">
            {samples.map(({ name, art, size }, index) => (
              <Button data-art={art} data-size={size} aria-pressed={index === 0 ? "true" : "false"}>
                <span class="art-thumb" aria-hidden="true" />
                <span>
                  <strong>{name}</strong>
                  <small>{size} MB</small>
                </span>
                <span class="art-check" aria-label="Approved" role="img" hidden={index !== 1} />
              </Button>
            ))}
            <Button data-art="local" hidden aria-pressed="false">
              <img class="art-thumb" alt="" />
              <span>
                <strong />
                <small />
              </span>
              <span class="art-check" aria-label="Approved" role="img" hidden />
            </Button>
          </div>
          <FileUpload.Root accept="image/png,image/jpeg" maxFileSize={5000000}>
            <FileUpload.Dropzone>
              <p>Drop one PNG or JPEG up to 5 MB. Your image stays on this device.</p>
              <FileUpload.Trigger variant="primary">Choose file</FileUpload.Trigger>
            </FileUpload.Dropzone>
            <FileUpload.Input aria-label="Local artwork" />
            <FileUpload.Clear>Remove local file</FileUpload.Clear>
          </FileUpload.Root>
          <p data-busy="" role="status" hidden>
            <Spinner size="sm" label="" /> Reading artwork…
          </p>
          <p role="alert" hidden />
        </div>
        <div class="art-details">
          <ContextMenu.Root>
            <ContextMenu.Trigger
              class="art-preview"
              tabindex={0}
              role="img"
              aria-label="Slow Orbit.png"
              data-art="orbit"
            >
              <img hidden alt="" />
            </ContextMenu.Trigger>
            <ContextMenu.Popup aria-label="Artwork actions">
              <ContextMenu.Item data-approve="">Approve artwork</ContextMenu.Item>
              <ContextMenu.Item data-next="">Next file</ContextMenu.Item>
            </ContextMenu.Popup>
          </ContextMenu.Root>
          <div class="art-caption" aria-live="polite">
            <strong>Slow Orbit.png</strong>
            <Badge variant="secondary">In review</Badge>
          </div>
          <Toolbar.Root aria-label="Artwork actions">
            <ToggleGroup aria-label="Review status">
              <Toggle value="approved">Approved</Toggle>
            </ToggleGroup>
            <Toolbar.Button data-next="">Next file</Toolbar.Button>
          </Toolbar.Root>
        </div>
      </div>
      <script innerHTML={script} />
    </section>
  );
}
