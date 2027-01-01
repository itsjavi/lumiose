# Typography

> Style individual headings, text, links and code, or typeset a whole article with `lu-prose`.

## Everyday text

Choose the heading level for the document outline. Use `lu-h1` through `lu-h6` for the size.
Here a level-two heading takes the third size.

```tsx check
export function InstallInstructions() {
  return (
    <div style={{ display: "grid", gap: "0.5rem" }}>
      <h2 class="lu-h3">Start a project</h2>
      <p class="lu-text">
        Run <code class="lu-code">npm create lumiose</code> and follow the{" "}
        <a class="lu-link" href="https://lumiose.dev/ui/">
          UI guide
        </a>
        .
      </p>
    </div>
  );
}
```

## Load the styles

The bundled theme includes Typography. Import it once in the root layout.

```ts
import "@lumiose/ui/styles.css";
import "@lumiose/ui/themes/default.css";
```

### Keep a local copy

For [copied components](themed-components.md), add `typography.css` to `ui.css`.
Use the classes directly on HTML elements.

```sh
npx lumiose ui add typography
```

```ts
import "@lumiose/ui/styles.css";
import "#/components/ui/ui.css";
```

## A preference form

Headings follow the body font until you choose a heading font. Card titles and labels keep their
own sizes. This card sets its fonts locally.

```sh
npx lumiose ui add card label switch
```

```tsx check
import { Card } from "#/components/ui/card.tsx";
import { Label } from "#/components/ui/label.tsx";
import { Switch } from "#/components/ui/switch.tsx";

export function BuildNotifications() {
  return (
    <Card.Root
      style={{
        "--lu-font-body": "system-ui, sans-serif",
        "--lu-font-heading": "Georgia, serif",
      }}
    >
      <Card.Header>
        <Card.Title>Build notifications</Card.Title>
        <Card.Description>
          Branch <code class="lu-code">main</code>
        </Card.Description>
      </Card.Header>
      <Card.Content>
        <form>
          <Label>
            <Switch.Root name="builds" defaultChecked />
            Email me when a build fails
          </Label>
        </form>
      </Card.Content>
    </Card.Root>
  );
}
```

## Articles and Markdown

Put `lu-prose` on the container around HTML from your Markdown renderer or CMS.
`lu-not-prose` excludes an element and its children from article selectors.
The article stays within `65ch`, and wide tables and code blocks scroll inside it.

```tsx check
import { Label } from "#/components/ui/label.tsx";
import { Switch } from "#/components/ui/switch.tsx";

export function BuildReport() {
  return (
    <article class="lu-prose">
      <h2>Faster previews</h2>
      <p>
        We cut the wait for a preview in half. See the <a href="#build-results">build times</a>{" "}
        below.
      </p>
      <blockquote>
        <p>Now I can review a change before my tea is ready.</p>
      </blockquote>
      <h3>Try it locally</h3>
      <ol>
        <li>
          Switch to the <code>main</code> branch.
        </li>
        <li>Build twice to warm the cache.</li>
      </ol>
      <pre role="region" tabindex={0} aria-label="Build command">
        <code>{"pnpm install --frozen-lockfile && pnpm build && pnpm build"}</code>
      </pre>
      <h3 id="build-results">Build times</h3>
      <figure>
        <table>
          <thead>
            <tr>
              <th>Cache</th>
              <th>Before</th>
              <th>After</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>Cold</th>
              <td>48 s</td>
              <td>35 s</td>
            </tr>
            <tr>
              <th>Warm</th>
              <td>18 s</td>
              <td>9 s</td>
            </tr>
          </tbody>
        </table>
        <figcaption>Median of five builds per branch.</figcaption>
      </figure>
      <hr />
      <div class="lu-not-prose">
        <Label>
          <Switch.Root name="weekly" />
          Send me weekly reports
        </Label>
      </div>
    </article>
  );
}
```

## Fonts and sizing

To host fonts locally, install the families you use. Import them before the rules in your app stylesheet.

```sh
npm install @fontsource-variable/inter \
  @fontsource-variable/fraunces \
  @fontsource-variable/jetbrains-mono
```

```css
@import "@fontsource-variable/inter";
@import "@fontsource-variable/fraunces";
@import "@fontsource-variable/jetbrains-mono";

:root {
  --lu-font-body: "Inter Variable", system-ui, sans-serif;
  --lu-font-heading: "Fraunces Variable", Georgia, serif;
  --lu-font-code: "JetBrains Mono Variable", monospace;
  --lu-text-size: 1.125rem;
  --lu-leading: 1.6;
}
```

### Use fonts the page already loads

For the same families loaded from Google Fonts, use their names from that stylesheet.
Set `--lu-font-heading` to `initial` in a subtree to follow the local body font again.

```css
.report {
  --lu-font-body: "Inter", system-ui, sans-serif;
  --lu-font-heading: "Fraunces", Georgia, serif;
  --lu-font-code: "JetBrains Mono", monospace;
}

.report aside {
  --lu-font-heading: initial;
}
```

## Defaults

| Text                    | Family           | Size                                    | Weight    | Line height   |
| ----------------------- | ---------------- | --------------------------------------- | --------- | ------------- |
| `lu-text`, `lu-prose`   | App font         | `1rem`                                  | Inherited | `1.5`         |
| `lu-h1`, `lu-h2`        | Body             | `2.25`, `1.875` × text size             | 600       | `1.12`, `1.2` |
| `lu-h3` through `lu-h6` | Body             | `1.5`, `1.25`, `1.125`, `1` × text size | 600       | `1.25`        |
| `lu-code`               | System monospace | `0.9em`                                 | Inherited | Inherited     |
| `lu-link`               | Body             | Inherited                               | Inherited | Inherited     |
| Card title              | Heading          | `1rem`                                  | 600       | `1.3`         |
| Label                   | Body             | `0.875rem`                              | 500       | `1.25`        |

[Theming](theming.md) covers the palette. Links use `--lu-link` or `--lu-foreground`, with an underline
and a visible keyboard focus ring. Unlayered app CSS wins over the theme.
