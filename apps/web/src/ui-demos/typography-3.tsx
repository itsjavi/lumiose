// Generated from packages/ui/docs/typography.md by apps/web/scripts/ui-demos.ts: do not edit.
// Change the example there and run `pnpm --filter @lumiose/web ui:demos`.
import { Label } from "../../../../packages/ui/themed/label.tsx";
import { Switch } from "../../../../packages/ui/themed/switch.tsx";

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
