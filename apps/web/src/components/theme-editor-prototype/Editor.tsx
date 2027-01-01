// Disposable design study for TASK-712. Compare the same live examples with ?variant=A, B or C.
// Only reachable through the dev-only branch of the website's existing UI route.
import { Head, Title } from "lumiose";
import { Alert } from "../../../../../packages/ui/themed/alert.tsx";
import { Button } from "../../../../../packages/ui/themed/button.tsx";
import { Card } from "../../../../../packages/ui/themed/card.tsx";
import { Dialog } from "../../../../../packages/ui/themed/dialog.tsx";
import { Input } from "../../../../../packages/ui/themed/input.tsx";
import { Skeleton } from "../../../../../packages/ui/themed/skeleton.tsx";
import { Switch } from "../../../../../packages/ui/themed/switch.tsx";
import { link } from "../../lib/site.ts";
import script from "./prototype.js?raw";

const icons = {
  undo: "M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12h-2",
  redo: "M15 5l5 5-5 5M20 10H10a6 6 0 0 0 0 12h2",
  reset: "M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6",
  shuffle:
    "M3 6h2.5c5.5 0 7.5 12 13 12H21m-3-3 3 3-3 3M3 18h2.5c2.1 0 3.5-1.6 5-4M14 9c1.3-2 2.6-3 4.5-3H21m-3-3 3 3-3 3",
  code: "m7 6-6 6 6 6m10-12 6 6-6 6M14 4l-4 16",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4",
  moon: "M20.5 14a9 9 0 0 1-10.4-10.5A9 9 0 1 0 20.5 14Z",
  color: "M12 21a9 9 0 1 1 9-9c0 3-2 4-5 4h-1c-2 0 1 5-3 5ZM7.5 11h.2M10 7.6h.2M14 7.6h.2M17 11h.2",
  type: "M4 7V4h16v3m-8-3v16m-4 0h8",
  adjust: "M3 6h6m4 0h8M3 18h11m4 0h3M3 12h2m4 0h12M9 4v4h4V4zM5 10v4h4v-4zM14 16v4h4v-4z",
  forward: "m9 6 6 6-6 6",
  back: "m15 6-6 6 6 6",
  done: "m5 12 4 4L19 6",
  close: "m6 6 12 12M6 18 18 6",
  down: "m6 9 6 6 6-6",
  arrow: "M5 17 17 5M6 5h11v11",
  disc: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-7 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  waves: "M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4",
};
function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg
      class="lab-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.75"
      stroke-linecap="round"
      stroke-linejoin="round"
      width="16"
      height="16"
      aria-hidden="true"
    >
      <path d={icons[name]} />
    </svg>
  );
}
const themes = [
  "#2255db",
  "#6746c5",
  "#a22979",
  "#c33148",
  "#b8450a",
  "#8a6006",
  "#00785d",
  "#06688b",
];
const tracks = [
  ["Night Signals", "3:52", "12,405"],
  ["Slow Orbit", "4:16", "8,210"],
  ["Afterglow", "2:59", "4,065"],
  ["First Light", "5:04", "2,873"],
  ["Parallax", "3:31", "1,452"],
];
function Artwork({ id }: { id: string }) {
  // Printed landscape. The ink follows the draft's primary colour.
  return (
    <svg
      aria-hidden="true"
      class="sleeve"
      viewBox="0 0 400 160"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id + "sky"} x2="0%" y2="100%">
          <stop stop-color="var(--ink)" />
          <stop offset="1" stop-color="#f8f5e8" />
        </linearGradient>
        <filter id={id + "paper"}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency=".7"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
      </defs>
      <path d="M0 0h400v160H0z" fill={"url(#" + id + "sky)"} />
      <circle cx="286" cy="68" r="44" fill="#fff5da" />
      <path
        fill="var(--ink)"
        opacity=".55"
        d="M0 62 37 80 67 74 105 93 164 83 225 103 279 81 307 88 372 54 400 66V160H0Z"
      />
      <path
        fill="var(--ink)"
        d="M0 104 60 81 86 83 144 104 172 98 239 122 281 111 328 91 350 96 400 71V160H0Z"
      />
      <path
        fill="var(--deep)"
        opacity=".7"
        d="M0 69 60 96 91 103 133 119 170 114 233 136 314 108 335 112 400 85V160H0Z"
      />
      <path
        fill="var(--deep)"
        d="M0 107 97 128 164 130 190 135 229 138 279 128 309 124 353 111 400 103V160H0Z"
      />
      {Array.from({ length: 11 }, (_, i) => (
        <path
          d={`M-8 ${118 + i * 5} Q110 ${152 + i * 3} 210 ${140 + i * 2} T420 ${117 + i * 4}`}
          stroke="#fff"
          opacity=".25"
          fill="none"
          stroke-width=".6"
        />
      ))}
      <path d="M0 0h400v160H0z" filter={"url(#" + id + "paper)"} opacity=".22" />
      <text
        x="21"
        y="39"
        fill="white"
        font-family="Georgia,serif"
        font-size="26"
        letter-spacing="-1"
      >
        Night Signals
      </text>
      <text x="23" y="56" fill="white" font-family="monospace" font-size="8" letter-spacing="2">
        NORTHLINE
      </text>
    </svg>
  );
}
function Chart({ id }: { id: string }) {
  const line =
    "M1 104 C20 101 39 63 64 68 S106 98 131 83 S173 22 198 34 S236 69 264 55 S306 13 330 25 S369 41 398 7";
  return (
    <Card.Root class="chart-card" data-inspect="primary">
      <Card.Content>
        <div class="row">
          <h3>Total streams</h3>
          <select aria-label="Stream period" class="period">
            <option>Last 7 days</option>
            <option>Last 4 weeks</option>
          </select>
        </div>
        <div class="stat">
          <strong>24,680</strong>
          <span>
            <Icon name="arrow" />
            12.8%
          </span>
        </div>
        <svg
          class="plot"
          viewBox="0 0 400 128"
          preserveAspectRatio="none"
          role="img"
          aria-label="Streams rising over the last 7 days"
        >
          <defs>
            <linearGradient id={id + "area"} x2="0%" y2="100%">
              <stop stop-color="currentColor" stop-opacity=".25" />
              <stop offset="1" stop-color="currentColor" stop-opacity=".01" />
            </linearGradient>
          </defs>
          {[8, 46, 84, 122].map((y) => (
            <path d={`M0 ${y}h400`} stroke="var(--lu-border)" stroke-dasharray="3 4" />
          ))}
          <path class="area" d={line + "V124H1Z"} fill={"url(#" + id + "area)"} />
          <path
            class="line"
            d={line}
            fill="none"
            stroke="currentColor"
            stroke-width="2.6"
            vector-effect="non-scaling-stroke"
          />
        </svg>
        <div class="days">
          {"Mon Tue Wed Thu Fri Sat Sun".split(" ").map((day) => (
            <span>{day}</span>
          ))}
        </div>
      </Card.Content>
    </Card.Root>
  );
}
function Release({ id }: { id: string }) {
  return (
    <div class="release-demo">
      <div class="column">
        <Chart id={id} />
        <Card.Root class="tracks" data-inspect="card">
          <Card.Content>
            <div class="row">
              <h3>Top tracks</h3>
              <button class="linklike expand">View all</button>
            </div>
            {tracks.map(([name, time, count], i) => (
              <div class="track" hidden={i > 2}>
                <span class={"album art" + i} aria-hidden="true"></span>
                <div>
                  <b>{name}</b>
                  <small>{time}</small>
                </div>
                <span class="plays">{count}</span>
              </div>
            ))}
          </Card.Content>
        </Card.Root>
      </div>
      <div class="column">
        <Card.Root class="settings" data-inspect="radius">
          <Card.Content>
            <Artwork id={id} />
            <h3>Release settings</h3>
            <label class="stack">
              Release title
              <Input required maxlength={42} defaultValue="Night Signals" />
            </label>
            <label class="row">
              Public release
              <Switch.Root defaultChecked />
            </label>
            <label class="row">
              Allow downloads
              <Switch.Root />
            </label>
            <div class="buttons">
              <button class="lu-button cancel" type="button" data-variant="secondary">
                Cancel
              </button>
              <Dialog.Root>
                <Dialog.Trigger variant="primary">Save changes</Dialog.Trigger>
                <Dialog.Popup>
                  <Dialog.Title>Save changes?</Dialog.Title>
                  <Dialog.Description>
                    Your new release settings will apply immediately.
                  </Dialog.Description>
                  <footer role="none">
                    <button class="dialog-mode" type="button">
                      Dark preview
                    </button>
                    <Dialog.Close>Cancel</Dialog.Close>
                    <Dialog.Close class="confirm" variant="primary">
                      Save changes
                    </Dialog.Close>
                  </footer>
                </Dialog.Popup>
              </Dialog.Root>
            </div>
          </Card.Content>
        </Card.Root>
        <Alert.Root class="saved" variant="success" live="polite" data-inspect="success">
          <Alert.Title>Release is live</Alert.Title>
          <Alert.Description>Available on all platforms.</Alert.Description>
        </Alert.Root>
      </div>
    </div>
  );
}
function Stage({ side }: { side: string }) {
  return (
    <section
      class="draft"
      data-side={side}
      aria-label={side === "left" ? "Theme preview" : "Dark preview"}
    >
      <div class="sample">
        <div class="scene" data-scene="Dashboard">
          <Release id={side} />
        </div>
        <div class="scene messages" data-scene="Feedback" hidden>
          <h2>Release activity</h2>
          <Alert.Root variant="info" live="off" data-inspect="info">
            <Alert.Title>Review in progress</Alert.Title>
            <Alert.Description>Artwork checks usually take one day.</Alert.Description>
          </Alert.Root>
          <Alert.Root variant="success" live="off" data-inspect="success">
            <Alert.Title>Audio uploaded</Alert.Title>
            <Alert.Description>All five tracks are ready to publish.</Alert.Description>
          </Alert.Root>
          <Alert.Root variant="warning" live="off" data-inspect="warning">
            <Alert.Title>Missing credits</Alert.Title>
            <Alert.Description>Add a songwriter for Slow Orbit.</Alert.Description>
          </Alert.Root>
          <Alert.Root variant="destructive" live="off" data-inspect="danger">
            <Alert.Title>Couldn’t publish</Alert.Title>
            <Alert.Description>Check your release date and try again.</Alert.Description>
          </Alert.Root>
          <div class="buttons">
            <Button class="retry" variant="primary">
              Try again
            </Button>
            <Dialog.Root>
              <Dialog.Trigger variant="destructive">Discard release</Dialog.Trigger>
              <Dialog.Popup>
                <Dialog.Title>Discard this draft?</Dialog.Title>
                <Dialog.Description>Only this preview will change.</Dialog.Description>
                <footer role="none">
                  <Dialog.Close>Cancel</Dialog.Close>
                  <Dialog.Close class="discard" variant="destructive">
                    Discard
                  </Dialog.Close>
                </footer>
              </Dialog.Popup>
            </Dialog.Root>
          </div>
          <p class="feedback-result" role="status"></p>
        </div>
        <article class="scene article" data-scene="Prose" hidden data-inspect="font">
          <div class="kicker">
            <span class="ornament">
              <Icon name="waves" />
            </span>{" "}
            Northline · Studio notes
          </div>
          <h2>Finding a rhythm in the quiet</h2>
          <p>
            Our first recording for <em>Night Signals</em> began on the last train home. Between
            stations, a loose window tapped out a steady beat.
          </p>
          <blockquote>
            We kept the sound of the carriage doors. You can hear it just before the chorus.
          </blockquote>
          <h3>Building the loop</h3>
          <p>
            We cut the recording into four bars, slowed it to <code>92 BPM</code> and built the bass
            line around it. Listen for these sounds on{" "}
            <a href="#tracks" class="articleLink">
              the first three tracks
            </a>
            .
          </p>
          <ul>
            <li>The window rattling on the downbeat</li>
            <li>A station bell, pitched down an octave</li>
            <li>The hum of the overhead lines</li>
          </ul>
        </article>
        <div class="scene samples" data-scene="States" hidden>
          <h2>Actions</h2>
          {(["primary", "secondary", "destructive"] as const).map((role) => (
            <section data-inspect={role}>
              <h3>{role[0]!.toUpperCase() + role.slice(1)}</h3>
              <div class="buttons">
                {["Rest", "Hover", "Pressed", "Disabled"].map((state) => (
                  <button
                    type="button"
                    class="lu-button"
                    data-variant={role}
                    data-state={state}
                    disabled={state === "Disabled"}
                  >
                    {state}
                  </button>
                ))}
              </div>
            </section>
          ))}
          <label class="stack">
            Contact email
            <Input type="email" aria-invalid="true" defaultValue="studio@" />
          </label>
          <p class="invalid">Enter a complete email address.</p>
          <fieldset class="audience" data-inspect="selection">
            <legend>Audience</legend>
            {["Everyone", "Followers", "Only me"].map((item, i) => (
              <label>
                <input type="radio" name={side + "-audience"} checked={i === 0} />
                {item}
              </label>
            ))}
          </fieldset>
          <h3>Loading tracks</h3>
          <Skeleton.Root aria-label="Loading tracks">
            <Skeleton.Item />
            <Skeleton.Item style={{ width: "65%" }} />
          </Skeleton.Root>
        </div>
      </div>
    </section>
  );
}
export function ThemeEditorPrototype() {
  return (
    <div id="lab" data-layout="A" data-tool="Palette">
      <Title>Theme editor · Lumiose UI</Title>
      {/* Fetch the study's CSS only on this dev page, outside the UI docs' stylesheet bundle. */}
      <Head>
        <link
          rel="stylesheet"
          href={link("/src/components/theme-editor-prototype/prototype.css")}
        />
      </Head>
      <div class="lab-top">
        <div class="lab-heading">
          <a href={link("/ui/")}>UI</a>
          <span>/</span>
          <h1>Theme editor</h1>
        </div>
        <div class="lab-actions">
          <button id="undo" class="ib" aria-label="Undo" title="Undo" disabled>
            <Icon name="undo" />
          </button>
          <button id="redo" class="ib" aria-label="Redo" title="Redo" disabled>
            <Icon name="redo" />
          </button>
          <button id="reset" class="ib" aria-label="Reset theme" title="Reset theme">
            <Icon name="reset" />
          </button>
          <span class="vr"></span>
          <button id="random" aria-label="Shuffle">
            <Icon name="shuffle" />
            <span>Shuffle</span>
          </button>
          <button id="export">
            <Icon name="code" />
            Get theme
          </button>
        </div>
      </div>
      <div class="lab-body">
        <aside class="tools" aria-label="Theme controls">
          <div class="tooltabs">
            {(["Palette", "Type", "Effects"] as const).map((tool, i) => (
              <button data-tool-tab={tool} aria-pressed={i === 0}>
                <Icon name={i === 0 ? "color" : i === 1 ? "type" : "adjust"} />
                {tool}
              </button>
            ))}
          </div>
          <div id="controls">
            <div id="palette">
              <div class="colorstart">
                <div class="row">
                  <strong>Base color</strong>
                  <select id="preset" aria-label="Preset">
                    <option value="blue">Blue</option>
                    <option value="mono">Monochrome</option>
                    <option value="custom" disabled>
                      Custom
                    </option>
                  </select>
                </div>
                <div id="seeds" aria-label="Generate both palettes">
                  {themes.map((c, i) => (
                    <button
                      class="seed"
                      aria-label={
                        ["Blue", "Violet", "Berry", "Rose", "Orange", "Ochre", "Emerald", "Teal"][i]
                      }
                      data-seed={c}
                      aria-pressed={i === 0}
                      style={{ "background-color": c, "outline-color": c }}
                    >
                      <Icon name="done" />
                    </button>
                  ))}
                  <label
                    class="chip custom-color"
                    title="Choose a base color for both modes. Edit exact values below."
                  >
                    <input
                      type="color"
                      id="customColor"
                      aria-label="Custom base color"
                      value={themes[0]}
                    />
                    <span aria-hidden="true">+</span>
                  </label>
                </div>
              </div>
              <div id="roles"></div>
            </div>
            <div id="typepanel" hidden></div>
            <div id="effectpanel" hidden></div>
          </div>
          <button id="audit">
            <span class="pass-dot"></span>
            <span id="health">Contrast</span>
            <Icon name="forward" />
          </button>
        </aside>
        <section class="stage">
          <div class="viewbar">
            <div class="scenes">
              {["Dashboard", "Feedback", "Prose", "States"].map((name, i) => (
                <button data-view={name} aria-pressed={i === 0}>
                  {name}
                </button>
              ))}
            </div>
            <div class="modes">
              <button
                aria-label="Light preview"
                title="Light"
                data-mode="light"
                aria-pressed="true"
              >
                <Icon name="sun" />
              </button>
              <button aria-label="Dark preview" title="Dark" data-mode="dark" aria-pressed="false">
                <Icon name="moon" />
              </button>
            </div>
          </div>
          <div id="canvas">
            <Stage side="left" />
            <Stage side="right" />
          </div>
        </section>
      </div>
      <noscript>Enable JavaScript to edit this preview.</noscript>
      <div class="lab-foot">
        <a href={link("/ui/theming/")}>
          Theming guide <Icon name="arrow" />
        </a>
        <span id="note" role="status"></span>
        <a href={link("/ui/")}>
          Component gallery <Icon name="arrow" />
        </a>
      </div>
      <div id="switcher" aria-label="Prototype layouts">
        <button id="prev" aria-label="Previous layout">
          <Icon name="back" />
        </button>
        <span id="layoutlabel">A · Sidebar</span>
        <button id="next" aria-label="Next layout">
          <Icon name="forward" />
        </button>
      </div>
      <dialog id="details">
        <div class="row">
          <h2 id="modalTitle">Theme</h2>
          <button class="ib" id="dismiss" aria-label="Close dialog">
            <Icon name="close" />
          </button>
        </div>
        <div id="modalBody"></div>
      </dialog>
      <script type="module" innerHTML={script} />
    </div>
  );
}
