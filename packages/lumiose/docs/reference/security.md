# Security in depth

> The details behind [Security](../concepts/security.md): what the strict Content Security Policy covers and how, URL and HTML sinks, raw text in scripts and styles, redirects, files from elsewhere, request URLs, body limits, default headers and secrets.

## Strict Content Security Policy

A strict CSP lets the browser run only the scripts and apply
only the styles the page meant to include, so injected markup cannot run code. **New projects start
with it:** every `create-lumiose` template sets `csp: "strict"` in `vite.config.ts`. The framework
default stays off, so a project set up by hand opts in.

```ts
csp?: "strict";
```

```ts
// vite.config.ts
import { lumiose } from "@lumiose/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [lumiose({ csp: "strict" })],
});
```

| Name  | Type       | Default | Description                                                                          |
| ----- | ---------- | ------- | ------------------------------------------------------------------------------------ |
| `csp` | `"strict"` | —       | A strict Content Security Policy: nonces per response, hashes for prerendered pages. |

With `lumiose({ csp: "strict" })`:

- **Pages rendered per request** (`server` routes, `spa` routes that reach the server) get a new
  random nonce for each response. Every inline `<script>` and `<style>` Lumiose writes carries it:
  the page's stylesheets that are inlined and the script after the linked ones (see
  [Styles](../concepts/styles.md)), the island loader, the
  streamed `<Suspense>` swaps, the speculation rules, the View Transitions opt-in and module
  preloads. The response gets this header:

  ```text
  Content-Security-Policy: script-src 'nonce-…'
    'strict-dynamic'; style-src 'self' 'nonce-…';
    object-src 'none'; base-uri 'self';
    frame-ancestors 'self'
  ```

  The header is one line, wrapped here to fit.

  `'strict-dynamic'` lets the scripts the page loads import their own modules (islands, SPA
  routes). Stylesheets from your own origin are allowed; inline styles need the nonce.
  `frame-ancestors 'self'` lets only your own pages frame them, so another site cannot overlay
  your forms (clickjacking). These responses also get `Cache-Control: private, no-store` unless the page sets its own: a nonce is
  only secret while no shared cache hands the same HTML to someone else.

- **Prerendered pages** (`static` routes, the shells of `spa` pages) are files that every visitor
  gets as they are, so a nonce would be the same for everyone. Each one gets the policy as
  `<meta http-equiv="Content-Security-Policy">`, first in `<head>`, with the SHA-256 hash of each
  inline script and style that Lumiose or your JSX wrote (the same ones that get a nonce per
  request) and `'self'` for scripts and stylesheets of your origin. It works on any static host.
  Browsers ignore `frame-ancestors` in a `<meta>` policy, so Lumiose leaves it out there.
  If your static host ignores `_headers`, configure it to send `X-Frame-Options: SAMEORIGIN` or
  `Content-Security-Policy: frame-ancestors 'self'` itself.
- **`style` props** render as rules of a nonce'd (or hashed) `<style>` that target a `data-l-v`
  attribute, instead of `style="…"` attributes, which a strict policy refuses. In the browser,
  styles are set through the CSSOM, which the policy allows. How the server writes them:
  - **One rule per distinct style.** Elements with the same declarations share a rule within a
    response, so a long list whose items repeat a few style values writes a few rules, not one per
    item.
  - **Precedence as an inline style.** A rule reads `[data-l-v="3"]:not(#a#b){…}`. `:not(#a#b)`
    matches every element (none has two ids) and weighs two ids, so the rule wins over your
    components' scoped rules, `:where()` defaults and most page rules, as an inline style does.
    Like an inline style, it gives way to `!important` rules, CSS animations, and the styles an
    island sets once it hydrates. Only a selector with two ids or more can win over it where it
    would not win over an inline style.
  - **Hydration.** An island sets every style of its elements through the CSSOM as it hydrates,
    and they drop their `data-l-v`: a style property the island removes later is unset, as without
    CSP, instead of falling back to the server's rule.
  - **Isolation.** A value cannot close its rule or the `<style>` element, and a comment, string,
    `url(` or bracket it leaves open is closed at its end, so it cannot reach other elements'
    rules. A value with a `url(` right after an identifier character (`éurl(`, `#url(`), which
    browsers may read differently, gets a `<style>` of its own.
- **Your own inline scripts and styles** written in JSX get the nonce automatically: a
  `<script innerHTML={…}>` in the document, a JSON-LD block, an SVG `<style>`. An explicit `nonce`
  prop wins. Strings rendered as text are escaped and never become elements, and raw HTML strings
  (`innerHTML` of another element) never get a nonce, nor a hash on prerendered pages: a script
  injected through such a string is blocked either way.
- **Static `style="…"` strings** (in JSX, and in `.md`/`.html` imports) are applied like `style`
  props: a nonce'd rule on the server, the CSSOM in the browser.
- **`cspNonce()`** returns the response's nonce during a server render (the document included) and
  in middleware, and `undefined` without strict CSP or while prerendering. Use it for markup you
  build yourself: a third-party snippet as a string, a custom `Content-Security-Policy` header, a
  script you create at runtime. In the browser it reads `<meta property="csp-nonce">`.
- **Your own policy wins.** A `Content-Security-Policy` header from `lumiose({ headers })` for the
  path, or one set with `response().setHeader()` or by middleware, replaces Lumiose's; with `headers`,
  the path's prerendered pages get no `<meta>` policy either. `lumiose dev` puts nonces on the page but sends no policy,
  because Vite injects styles of its own for hot updates.

Elements that the client creates later (a `<style>` inside an `<svg>` rendered after a client
navigation) take the nonce from `<meta property="csp-nonce">`. A prerendered page has no nonce,
so such an element is refused there unless it was in the prerendered HTML: put its rules in the
file's `<style>` block.

## Client navigation and spread props

`navigate()` and the redirects of enhanced form actions only
follow `http:` and `https:` URLs (relative ones included); a `javascript:` or `data:` location
throws a `TypeError` instead of running in the page. Spread props drop lowercase `on*` keys
(`{...{ onclick: "…" }}`): an inline handler attribute is a script sink, so handlers are only
functions in `onClick`. They drop `innerHTML`, `textContent` and an iframe's `srcdoc` (in any
case) too, on the server and the client: an object from JSON (a notification passed to a toast as
it came) cannot inject markup, and only a written `innerHTML` or `srcdoc` prop sets HTML, next to a
spread too (`<div {...rest} innerHTML={html} />`).

> **Warning:** `<Dynamic component="div">` takes its props as written ones: it applies
> `innerHTML`, `textContent` and `srcdoc` from them. Never spread an object from JSON, or any
> other untrusted object, into `Dynamic`.

## Unsafe URLs

A dynamic value for a URL attribute (`href`, `src`, `action`, `formaction`,
`xlink:href`, `poster`, `data`, …) whose scheme is `javascript:`, `vbscript:` or `data:text/html`
renders as `about:blank#blocked`, on the server and in the browser, with a
[LUM4009](../errors/LUM4009.md) warning in development. Case, leading spaces and control
characters, and tabs or newlines inside the scheme do not get past it. String literals in your JSX
are left as written.

## Raw HTML

`innerHTML={…}` and an iframe's `srcdoc={…}` render a string as HTML, as it is: a
script in it runs, in a `srcdoc` frame with the page's origin and access to the page. Pass them only
HTML you trust (your own, or sanitized). With `csp: "strict"` the browser refuses a script injected
either way: neither gets a nonce, and a `srcdoc` frame inherits the page's policy (checked in
Chromium, Firefox and WebKit). For HTML you do not control in a frame, add `sandbox` (without
`allow-same-origin`), which gives the frame an origin of its own.

## JSON and raw text in script and style

**JSON in a `<script>`** (JSON-LD, an import map): write it as a text child. In a JSON-typed script
(`application/ld+json` and other `…json` types, `importmap`, `speculationrules`), Lumiose writes
every `<` as `\u003c`. So a value such as `"</script><script>…"` can't close the element, and the
JSON reads back the same:

```tsx
export function ArticleData(props: { title: string; author: string }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: props.title,
    author: { "@type": "Person", name: props.author },
  };
  return <script type="application/ld+json">{JSON.stringify(data)}</script>;
}
```

The text of any `<script>` or `<style>` is raw text: it is written as it is, not HTML-escaped,
except for the character after a `<` that could open a tag, an end tag or a comment (a letter, `!`,
`/` or `?`), which Lumiose escapes: `<img` becomes `<\u0069mg` in a script and `<\69 mg` in a
style, `</script` becomes `<\/script` and `<!--` becomes `<\!--`. So a value can't end the
element, nor open a tag where the element ends up inside `<svg>` or `<math>` (a component whose
root is a `<style>`), whose `<style>` and `<script>` text the browser parses as markup. The escapes
read back as written in JavaScript strings, template literals, regular expressions and
identifiers, and in CSS strings, identifiers and URLs. They don't in script code with `<` right
before a keyword or `!` (`i<this.n`, `a<!b`: write `i < this.n`), in raw template strings
(`String.raw`), for `<!` in a regular expression with the `u` or `v` flag, and for a CSS `<!--`. A
`<style>` or `<script>` written inside `<svg>` or `<math>`, or under a root such as `<g>`, is an SVG
or MathML element: its text is escaped as usual, and the parser decodes it. See
[Head and metadata](../concepts/head.md) for JSON-LD per page.

## Error details

In production server rendering, `<ErrorBoundary>` fallbacks receive a generic
error with a short `digest`, and the original error is logged with the same digest
([ErrorBoundary](components.md#errorboundary)).

## Redirects

`redirect()` accepts paths and `http(s)` URLs only; a `javascript:` or `data:`
location throws. For a user-supplied target (`?next=`), accept only same-origin paths, or the user
lands wherever a link sends them:

```ts
// A `next` parameter as a path of this site, else the fallback.
function safeNext(next: string | null, fallback = "/"): string {
  if (next === null || !next.startsWith("/")) return fallback;
  if (next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
redirect(safeNext(url.searchParams.get("next")));
```

Trailing-slash redirects (`lumiose({ trailingSlash })`) and the redirects of i18n (a missing
translation with `missing: "redirect"`, locale detection) always stay on your site, also for a
request path such as `//evil.com/` or `/es//evil.com`. `href()` refuses `.` and `..` as param values, which a browser
would resolve into another route.

## Files from elsewhere

Icon sets, Markdown and HTML often come from outside the project. The
compiler guards against what such files could carry:

- **SVG imports** are untrusted input. They keep an allowlist of SVG elements and attributes: no
  scripts, handlers, `<foreignObject>` HTML, `javascript:` URLs or animations of links, and
  `<style>` text cannot open a tag. They load nothing from outside the file: external `href`s on
  `<use>`, `<image>` and `<feImage>`, `url()`s to other files and `@import` are dropped, so an
  icon set cannot track the people who view your pages ([SVG imports](../concepts/svg.md)).
- **Markdown and HTML imports** are trusted author files, compiled as written: raw HTML, inline
  handlers and, in `.html`, scripts are kept, and nothing sanitizes them at runtime. Review them
  like code, and never put end-user content in them ([Markdown and HTML imports](../concepts/content.md)).
- **`$` constants** in style blocks cannot end their declaration or the `<style>` element
  ([LUM3021](../errors/LUM3021.md)), so data in a constant cannot add CSS outside its scope.
- **Frontmatter** keys such as `__proto__` stay plain data.
- **Depth limits** turn absurdly nested files into errors instead of crashes or stalls: CSS
  blocks past 64 levels and parentheses past 16 ([LUM3014](../errors/LUM3014.md)), SVG elements past 128
  (in an SVG's own CSS, blocks past 64 levels lose their content instead),
  Markdown and HTML past 512 ([LUM1009](../errors/LUM1009.md)).

## Cross-site form posts

Form actions, and posts to endpoints that another site can send without a CORS preflight (form
encodings, `text/plain`, `<a ping>`'s `text/ping`, no content type), are checked against the `Origin` header (on by default, `lumiose({ csrf })`); see [Data and actions](../concepts/data-and-actions.md).

## Request URLs

`lumiose dev`, `lumiose preview` and `@lumiose/adapter-node` build each request's URL
from the server's origin (`ORIGIN`, else the socket's protocol and the `Host` header) plus the
request target's path, appended as is: a request for `//attacker.test/reset` stays on your origin
with that path, so `ctx.url`, `url()`, the cross-site check and `fetchJSON()`'s same-origin test
never see another host. Targets that are not a path (`http://other/x`, or `*` other than with
`OPTIONS`) and invalid `Host` headers get `400 Bad Request`. Behind a proxy that rewrites the
host, set `ORIGIN` (or the adapter's `origin`) so a client cannot choose the origin through `Host`.

## Proxied responses

An endpoint or middleware can return what `fetch()` returned. `fetch()` decodes the body, so Lumiose
drops the `Content-Encoding` and `Content-Length` of the encoded one. On Node, a response whose body
does not have its declared `Content-Length` is cut off and its connection closed.

## Request body limits

Every request body is bounded (decision-29): URL-encoded forms, JSON and
other bodies at 1 MB, `multipart/form-data` (uploads) at 10 MB. A larger request gets `413 Payload
Too Large`, refused before reading when its `Content-Length` says so, else as soon as the bytes
read pass the limit; nothing buffers an unbounded body. The limits hold for form actions
(`ctx.formData()`), endpoints (`request.formData()`, `json()`, `text()`, `arrayBuffer()` read the
bounded body) and middleware alike, in every deployment. The client's `Content-Type` picks the
limit, except that `json()` and `text()` keep the 1 MB one: declaring `multipart/form-data` does
not raise a JSON endpoint's limit. `formData()` and raw reads (`arrayBuffer()`, `request.body`, for
a multipart parser of your own) of a multipart body get the upload limit. A `request.clone()` keeps
these limits; a request re-wrapped with `new Request(request)` keeps the Content-Type's limit only,
so its `json()` and `text()` read a body declared multipart up to the upload limit: call them on
the request itself or a clone. Raise or lower the limits for the app with
`lumiose({ limits })`, and for one route with `export const limits` in its page or endpoint file.

```ts
limits?: { body?: number | string; upload?: number | string };
```

```ts
// vite.config.ts: for the app
lumiose({ limits: { body: "2mb", upload: "50mb" } });
```

```ts
// A page or endpoint file: for one route
export const limits = { upload: "200mb" };
```

| Name            | Type               | Default  | Description                                               |
| --------------- | ------------------ | -------- | --------------------------------------------------------- |
| `limits.body`   | `number \| string` | `"1mb"`  | URL-encoded forms, JSON and any other non-multipart body. |
| `limits.upload` | `number \| string` | `"10mb"` | `multipart/form-data` bodies (uploads).                   |

Sizes are bytes or a string such as `"512kb"` or `"1mb"` ([`lumiose()` options](vite.md#lumiose)).

## Default response headers

To let another origin embed your app, remove the default framing restriction.

```ts
lumiose({ headers: { "x-frame-options": "" } });
```

If you send a Content Security Policy, its `frame-ancestors` directive must allow the embedding
origin too. The strict policy for pages rendered per request allows only `'self'`.

These defaults apply to every response. Override a value in `lumiose({ headers })` or remove it
with `""`.

| Header                   | Value                             | Effect                                |
| ------------------------ | --------------------------------- | ------------------------------------- |
| `X-Content-Type-Options` | `nosniff`                         | No MIME sniffing of uploads and JSON. |
| `Referrer-Policy`        | `strict-origin-when-cross-origin` | No full URLs to other sites.          |
| `X-Frame-Options`        | `SAMEORIGIN`                      | Only the same origin can frame pages. |

## Server-only code

Server-only code (`*.server.*` files, `src/server/`) never reaches the browser: imports from
client code fail `lumiose dev`/`lumiose build` (`LUM4003`), `lumiose dev` refuses to serve the files
(`server.fs.deny`), and only `import.meta.env.PUBLIC_*` variables reach client code (`envPrefix`).
See [Server](../concepts/server.md).

## What the page sends

Island props, values awaited inside islands and the scoped state islands
use (`defineState`) are serialized into the page as plain data (JSON in
`<script type="application/json">`, escaped so it cannot end the element): anyone who loads the
page can read them. Never pass a secret there; keep it in server-only modules.

## Secrets

`signedCookie()` needs a secret of at least 32 bytes in production
(`LUMIOSE_SECRET`); a shorter one throws when the cookie is used (in development it warns).
`{ allowWeakSecret: true }` opts out.

## Compression

`@lumiose/adapter-node` compresses responses; for pages that render a secret next
to reflected input, see BREACH in the [adapter reference](adapter-node.md).

## Common mistakes

- **An inline script built as a string** (`<div innerHTML={'<script>…</script>'}>`, a snippet
  added at runtime). Lumiose only nonces elements written in JSX: the browser refuses it and logs a
  CSP violation. Write it as a JSX `<script>`, add `nonce={cspNonce()}` to the markup you build,
  or load the code as a module.
- **A `<style>` inside an `<svg>` that only the client renders, on a prerendered page.** No nonce
  exists there. Put the rules in the file's `<style>` block.
- **Expecting the policy in `lumiose dev`.** Dev sends none; check with `lumiose build` and
  `lumiose preview` or your server.
- **Adding `'unsafe-inline'` to make an error go away.** It disables the protection for every
  inline script. Find the element in the console message and give it the nonce instead.
