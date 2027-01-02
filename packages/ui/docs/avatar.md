# Avatar

> Avatar shows a person's picture or a fallback such as their initials. Delay the fallback to avoid a flash when a picture loads quickly.

## Examples

```sh
npx lumiose ui add avatar
```

```tsx check
import { Avatar } from "#/components/ui/avatar.tsx";

// A portrait drawn inline, so the example runs anywhere.
const portrait = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
    <rect width="80" height="80" fill="#c7d2fe"/>
    <circle cx="40" cy="31" r="14" fill="#4338ca"/>
    <path d="M12 80a28 28 0 0 1 56 0z" fill="#4338ca"/>
  </svg>`,
)}`;

export function Reviewers() {
  return (
    <ul aria-label="Reviewers" style={{ display: "flex", gap: "0.5rem", "list-style": "none" }}>
      <li>
        <Avatar.Root>
          <Avatar.Image src={portrait} alt="Ada Lovelace" />
          <Avatar.Fallback role="img" aria-label="Ada Lovelace" delay={600}>
            AL
          </Avatar.Fallback>
        </Avatar.Root>
      </li>
      <li>
        <Avatar.Root>
          <Avatar.Image src="/avatars/missing.jpg" alt="Grace Hopper" />
          <Avatar.Fallback role="img" aria-label="Grace Hopper">
            GH
          </Avatar.Fallback>
        </Avatar.Root>
      </li>
    </ul>
  );
}
```

### Track image loading in an island

Add the [themed button](themed-components.md#add-components) with `npx lumiose ui add button`.

```tsx check
import { Avatar } from "#/components/ui/avatar.tsx";
import { Button } from "#/components/ui/button.tsx";
import type { AvatarLoadingStatus } from "@lumiose/ui/avatar";
import { signal } from "lumiose";

const portrait = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">
    <rect width="80" height="80" fill="#fde68a"/>
    <circle cx="40" cy="31" r="14" fill="#b45309"/>
    <path d="M12 80a28 28 0 0 1 56 0z" fill="#b45309"/>
  </svg>`,
)}`;

export function ProfilePicture() {
  const broken = signal(false);
  const status = signal<AvatarLoadingStatus>("loading");
  return (
    <>
      <Avatar.Root>
        <Avatar.Image
          src={broken() ? "/avatars/missing.jpg" : portrait}
          alt=""
          onLoadingStatusChange={(next) => status.set(next)}
        />
        <Avatar.Fallback aria-hidden="true">AL</Avatar.Fallback>
      </Avatar.Root>
      <p>Ada Lovelace (picture: {status()})</p>
      <Button onClick={() => broken.set(!broken())}>
        {broken() ? "Fix the picture" : "Break the picture"}
      </Button>
    </>
  );
}
```

## Anatomy

```tsx
<Avatar.Root>
  <Avatar.Image />
  <Avatar.Fallback />
</Avatar.Root>
```

| Part       | Renders                                                                                        |
| ---------- | ---------------------------------------------------------------------------------------------- |
| `Root`     | `<lu-avatar>`, an inline grid with one cell, `data-loaded` once the image has loaded.          |
| `Image`    | `<img data-loading>`: `data-loading` while it loads, `data-error` when it failed, both hidden. |
| `Fallback` | `<span data-fallback>`, hidden once the image has loaded.                                      |

The image is the root's `<img>` child; anything else inside, such as a status badge, is yours to
place.

## Headless

```ts
import { Avatar } from "@lumiose/ui"; // or "@lumiose/ui/avatar"
```

Put `import "@lumiose/ui/styles.css";` once in the [root layout](installation.md#import-the-stylesheets).
The optional `@lumiose/ui/avatar.css` in `lu.core` stacks the image above the fallback in
one grid cell. It uses `visibility` so lazy images still load. Give `Root` a fixed size to
prevent layout shifts. Style `class`, `[data-loaded]`, `[data-loading]`, `[data-error]` and `[data-fallback]`.

The [theme](themed-components.md#import-uicss) adds `lu-avatar` to `Root` for a muted 40px square with a covering image
and centred initials. Set `--lu-radius` or `border-radius: 50%` to round it.

```css
.avatar {
  place-items: center;
  inline-size: 3rem;
  block-size: 3rem;
  overflow: hidden;
  border-radius: 50%;
  background: #f4f4f5;
}
.avatar > img {
  inline-size: 100%;
  block-size: 100%;
  object-fit: cover;
}
```

A custom fallback animation replaces the zero-length `lu-avatar-delay` animation. Keep both with
`animation: lu-avatar-delay 0s var(--lu-avatar-delay, 0s) backwards, my-fade 200ms`.

## Keyboard and focus

Avatar takes no focus and handles no keys. Give it one accessible name.

- Beside a visible name, use `alt=""` on the image and `aria-hidden="true"` on the fallback.
- Alone, give the image an `alt` and the fallback `role="img"` with the same `aria-label`.
  Only one shows, so screen readers announce the name once and skip spelling out initials.

## Without JavaScript, and the client script

The server shows the fallback if you omit `Image` or supply neither `src` nor `srcset`. A sourceless image
keeps its dimensions and starts with `data-error`. With a source only the image is visible
and named, even on failure, when the browser shows a broken image.

> **Script:** 0.51 kB Brotli.
> Loaded once without the Lumiose runtime, also in islands. It [tracks the image](how-it-works.md#lu-avatar)
> and shows the fallback during loading and on failure. `onLoadingStatusChange` needs an island.

> **Browser support:**
>
> - **The `scripting` media query**, which keeps a loading image hidden only where scripts run:
>   Chrome and Edge 120, Firefox 113, Safari 17. Elsewhere a loading image shows as it arrives.
> - **CSS grid and `visibility`**: every browser.

## Related

- [UI components](README.md): the approach, styling and the other components.
- [Theming](theming.md): the default theme's classes and custom properties.

## API

### Avatar.Image

| Prop                    | Type                                                 | Default |                                                                                                                                                       |
| ----------------------- | ---------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `onLoadingStatusChange` | `(status: "loading" \| "loaded" \| "error") => void` |         | Called when the loading status changes; `"error"` also when there is no `src` or `srcset`. An island hears the status the image had when it hydrated. |

Every native `<img>` prop passes through: `src`, `srcset`, `sizes`, `alt`, `width`, `height`,
`loading`, `decoding`, `fetchpriority`. A new `src` or `srcset` starts over at `"loading"`.
For the DOM event, use [`on:loadingstatuschange`](how-it-works.md#lu-avatar).

### Avatar.Fallback

| Prop    | Type     | Default |                                                                                                           |
| ------- | -------- | ------- | --------------------------------------------------------------------------------------------------------- |
| `delay` | `number` | `0`     | How long to wait before showing the fallback, in milliseconds: an image that loads sooner never shows it. |

### The other parts

`Root` and `Fallback` pass through native props, including `class`, `style`, `aria-*`, `data-*` and handlers.

### Composition

| Prop | On | Default | Description |
| --- | --- | --- | --- |
| `render` | `Fallback` | Anatomy element | A suitable HTML tag or a function that forwards the prepared props to one element. |

**Differences from Base UI's Avatar.** The image is always in the page, as with Base UI's
`keepMounted`: it starts loading with the server HTML, supports `loading="lazy"`, and shows without
JavaScript. Without either `src` or `srcset`, the status is `"error"`.
