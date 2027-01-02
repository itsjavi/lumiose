# Changelog

All Lumiose packages share one version, except those released outside lockstep (@lumiose/ui), which keep their own changelog in their directory.

## 0.11.0 (2027-01-01)

### Features

- **web:** prototype the theme editor and record the M20 design (TASK-712) (83e27922)

### Fixes

- **cli:** keep plain UI starters compatible with framework 0.11 (TASK-740) (44004d0f)
- **web:** expose docs navigation and pair gallery button colours in WebKit (TASK-738) (c4bac7ee)
- **web:** show installed component imports in Anatomy (TASK-737) (da9817da)
- **web:** put Theme editor after UI and above the gallery (TASK-735) (a3194a22)
- **cli:** require UI 0.5.0 for themed starters and automatic installs (TASK-734) (566a4c38)
- **cli:** check a hoisted UI against the app before installing fonts (TASK-734) (e827d386)
- **web:** keep block drafts local and match installed examples (TASK-733) (25ffd3fe)
- **cli:** check uninstalled UI before adding theme dependencies (TASK-734) (9d60f0fb)
- **ci:** wait for both theme releases and restore the UI site sources (TASK-734) (d228a5bb)
- **vscode:** the bundled language server starts without Vite; stsx mode verified in VS Code (TASK-702, TASK-582) (23b47893)
- **ci:** wait for compatible framework and UI releases before deploying Pages (TASK-700) (848576dd)

### Scale

The large-app benchmark (1,500 routes, 5,000 components), working tree against v0.10.0 (bb0306cb), medians of 3 rounds on Apple M1 Max (10 cores, 32 GB, darwin 27.0.0 arm64, Node v24.24.0). The release gate stops at a ratio above 1.2.

| Metric                       | Previous | This release | Ratio |
| ---------------------------- | -------- | ------------ | ----- |
| Production build (ms)        | 26571.8  | 26481.6      | 0.997 |
| Dev cold start (ms)          | 987.4    | 971.4        | 0.984 |
| HMR latency (ms)             | 88.4     | 86.5         | 0.978 |
| Server memory, peak RSS (MB) | 567.6    | 566          | 0.997 |

## 0.10.0 (2027-01-01)

### Features

- **server,ui:** deferred server attributes; Field links its parts in any order without JavaScript (TASK-690, TASK-679) (c44a0cf9)
- **ui,cli,web:** the component registry on lumiose.dev and shadcn CLI installs (TASK-663 phase 2) (33fb4b88)
- **ui,cli:** themed Button, Badge and Card, a generated default.css, and `lumiose ui add` (TASK-663 phase 1) (87b0dc18)
- **web:** a Preview/Code switch on every UI example and a sticky On this page nav (TASK-672) (55f6d54c)
- **check:** LUM4012 for UI parts passed into an island, LUM3022 for missing UI structural CSS (TASK-674, TASK-673) (b2cc36f1)
- **cli:** index installed UI components and resolve named MCP calls (TASK-653) (9105fc25)

### Fixes

- **ui,vite:** virtual lists keep focus, linked installs ship their scripts, popups place under partial anchor support (TASK-687, TASK-688, TASK-686) (a83e63c3)
- **compiler:** harden CSS value validation, nesting limits, and Markdown script filtering (#29) (2c1876b4)
- **create:** --ui works when create-lumiose runs on its own (TASK-694) (34869efc)
- **vite,compiler:** scaffolded --ui apps build again, and quoted destructured keys compile (TASK-693, TASK-691) (98be2c55)
- **cli:** report LUM4002 only on JSX elements with client directives (TASK-666) (28b46843)
- **compiler:** fix CSS, SVG, and content crate edge cases from code review (#28) (aaa40450)
- **web:** render the Clipboard snippet demo as a wrapping code element (0414387e)
- **web:** give UI preview full inline width so VirtualGrid renders multiple columns (2640ee77)
- **site-kit:** handle regex literals and unmatched chars in highlightScript (526bd6c1)

### Scale

The large-app benchmark (1,500 routes, 5,000 components), working tree against v0.9.1 (6cb56145), medians of 3 rounds on Apple M1 Max (10 cores, 32 GB, darwin 27.0.0 arm64, Node v26.15.1). The release gate stops at a ratio above 1.2.

| Metric                       | Previous | This release | Ratio |
| ---------------------------- | -------- | ------------ | ----- |
| Production build (ms)        | 25959.1  | 25633.2      | 0.987 |
| Dev cold start (ms)          | 929.4    | 900          | 0.968 |
| HMR latency (ms)             | 91       | 92.9         | 1.021 |
| Server memory, peak RSS (MB) | 497      | 496.4        | 0.999 |

## 0.9.1 (2026-12-29)

### Features

- **web:** display latest Lumiose and @lumiose/ui versions across the site (14cc5d68)
- **web:** redesign /ui gallery with category filters and top-titled cards (f4ab5d1a)
- **bench:** fullstack results on a release name its version, not its commit (936573f7)

### Fixes

- **web:** keep footer colophon on one line and ignore overflow-clipped targets in a11y test (a984b86f)
- **lumiose:** fix reactive core, hydration, and DOM runtime edge cases (#18) (7462aef2)
- **ui,web:** resolve CI e2e, a11y, reflow, and cross-browser failures (ea2ec700)
- **ui,web:** add virtualized grid picker docs demos, preflight wasm toolchain, and resolve M17 follow-ups (c333e8a4)
- **docs:** resolve theming.md conflict markers (TASK-631) (0a2e67f1)
- **release:** the compiler loader expects the released version again (#15) (3d47ed68)
- **vite,stsx,lumiose:** strip queries on .html importer guard, use Object.keys in state, tighten 403 test (95607c4e)
- **svg:** reject multi-colon SMIL attributeName values (3d91cb62)
- **web:** the js-framework-benchmark tables can be scrolled with the keyboard (ad5d183d)
- **bench:** results name the machine by its CPU, and the notes describe the current versions (ba86c01b)

### Scale

The large-app benchmark (1,500 routes, 5,000 components), working tree against v0.9.0 (3ed45132), medians of 3 rounds on Apple M1 Max (10 cores, 32 GB, darwin 27.0.0 arm64, Node v26.15.1). The release gate stops at a ratio above 1.2.

| Metric                       | Previous | This release | Ratio |
| ---------------------------- | -------- | ------------ | ----- |
| Production build (ms)        | 26977.9  | 26869.9      | 0.996 |
| Dev cold start (ms)          | 946.5    | 920.7        | 0.973 |
| HMR latency (ms)             | 81.7     | 89.7         | 1.097 |
| Server memory, peak RSS (MB) | 495.5    | 493          | 0.995 |

## 0.9.0 (2026-12-22)

### Features

- **site:** show the measured framework versions on the benchmark pages (539c8fc5)
- **vite:** dev inspector in the new identity, with the Corner L logo (TASK-617) (1c30782b)
- **site-kit:** syntax colours are back in code blocks and on the landing (user, 2026-11-17) (ff6de885)
- **web:** the landing is a hero with live code, four rows, a UI strip and a closing box (TASK-607) (293c5d62)
- **web:** /ui opens on a gallery of every component, and a component page leads with its preview, usage and props (TASK-614) (f9fe504a)
- **web:** docs sections set words beside their code, with a step bar on step pages (TASK-608) (6e1a28c5)
- **web:** benchmarks, showcase, playground and 404 in the black-and-white look, with the stack table on /benchmarks (TASK-606) (637c1a87)
- **web:** favicon and Open Graph images in the Corner L identity (TASK-605) (2f782328)
- **web:** beams of light behind every page replace the WebGL light field (TASK-605) (c26d4dc3)
- **site-kit:** components in the black-and-white look, with the Corner L logo (TASK-604) (ddcb9d97)
- **site-kit:** tokens in the black-and-white identity, with a contrast test (TASK-602) (6ad9886b)

### Fixes

- **vite,stsx:** a file a browser names with ?client or ?raw stays behind server.fs.allow (e7265e97)
- start TypeScript 7.1 in the language server, and two browser bugs (#5) (04ccf278)
- request and response hardening from the framework advisory review (#3) (bec92512)
- **adapter-vercel:** @vercel/nft 1.11.6, which clears the glob and minimatch advisories (12d16292)
- **css:** a declaration that makes Lightning CSS panic is kept as written (TASK-618) (d044db19)
- **css:** a Lightning CSS panic in the value checks no longer escapes process (TASK-618) (d05ed1c4)
- **web:** the search field uses the shared focus ring, and demo links and the gallery arrow take the text colour (TASK-615) (96ea0050)
- **site-kit:** the header keeps 85% of the page background; the site drops its override and its skip link is no longer amber (TASK-615) (b002af52)
- **web:** the landing's hero starts at the top of the code panel, with less room above (TASK-607) (197f9093)
- **web:** the header keeps 85% of the background, so its links hold 4.5:1 over content scrolling under it (TASK-605) (d95a610c)
- **web:** the sidebar's current-page dot is drawn, so it stays out of the link's name (TASK-608) (135c8865)
- **web:** the /ui title breaks at 320 px and the props link is a 24 px target, with the section's contributing notes (TASK-614) (42ecc27d)
- **web:** a demo beside words cannot widen a phone's page; sidebar links are 24 px tall (TASK-608) (0fc6808b)
- **web:** the landing's proof numbers follow the theme; screenshots of the shell (TASK-605) (98e654bc)
- **compiler:** LUM1010 bounds nested '<' speculation so OXC parses in bounded time (TASK-600) (03861868)
- **compiler,css:** bound the scanner's ref-order check and catch Lightning CSS panics (TASK-599) (6a7d44f7)

### Scale

The large-app benchmark (1,500 routes, 5,000 components), working tree against v0.8.1 (93ba262d), medians of 3 rounds on Apple M1 Max (10 cores, 32 GB, darwin 27.0.0 arm64, Node v26.15.1). The release gate stops at a ratio above 1.2.

| Metric                       | Previous | This release | Ratio |
| ---------------------------- | -------- | ------------ | ----- |
| Production build (ms)        | 29021.5  | 27558.3      | 0.950 |
| Dev cold start (ms)          | 967.2    | 977.7        | 1.011 |
| HMR latency (ms)             | 79.9     | 82.8         | 1.037 |
| Server memory, peak RSS (MB) | 492.1    | 498.8        | 1.014 |

## 0.8.1 (2026-10-25)

### Features

- **site:** internal links with trailing slashes (TASK-598) (8d3d39f0)
- **site:** Open Graph images and an SEO pass on titles and descriptions (TASK-597) (68eae180)
- **vscode:** publish the extension from the release workflow, in lockstep, as itsjavi.lumiose-vscode (TASK-594) (38dc556d)

### Scale

Not measured: the scale gate was skipped (`--skip-scale-gate`).

## 0.8.0 (2026-10-25)

### Features

- **web:** an STSX docs section between Docs and UI, with its own llms.txt (TASK-585) (ce6b59d7)
- **language-server:** stsx mode for projects that use @lumiose/stsx without Lumiose (TASK-582) (dad8599c)
- **stsx:** stsx typegen and plugin-written shadows for tsc (TASK-581) (76787568)
- **stsx:** @lumiose/stsx, a Vite plugin for .stsx files in React, React Router and Solid (TASK-578) (f1e0e032)
- **compiler:** compileTsx emits .stsx as TSX and CSS for other JSX frameworks (TASK-577) (3356e80c)
- **vite:** lumiose({ scopedStyles }) chooses the scope marker, specificity and namespace (TASK-576) (d58aee38)
- **runtime:** apply class-strategy scope tokens on the client and the server (TASK-574) (b5984a74)
- **compiler:** scope markers per scopedStyles, attribute or class (TASK-573) (58d9eca4)
- **css:** scope selectors per strategy, specificity and namespace (TASK-572) (e1a6e5c1)

### Fixes

- **runtime:** apply only the scope tokens the compiler writes, on the client as on the server (TASK-590) (1d657555)
- **stsx:** honour server.fs.allow in dev, and keep shadows inside the shadow directory (TASK-588, TASK-589) (6e90cbad)
- **stsx:** reject .stsx React Router route modules by their route exports, with regression tests (TASK-578) (ad5476f7)
- **stsx:** source maps resolve to the .stsx source in dev and production (TASK-580) (13bb0e1c)
- **stsx:** one hot update per save, CSS-only for style and constant edits (TASK-579) (d88fa42a)

### Scale

The large-app benchmark (1,500 routes, 5,000 components), working tree against v0.7.1 (13e9c9c6), medians of 3 rounds on Apple M1 Max (10 cores, 32 GB, darwin 27.0.0 arm64, Node v26.8.1). The release gate stops at a ratio above 1.2.

| Metric                       | Previous | This release | Ratio |
| ---------------------------- | -------- | ------------ | ----- |
| Production build (ms)        | 30724.7  | 30709.1      | 0.999 |
| Dev cold start (ms)          | 1088.9   | 1045.5       | 0.960 |
| HMR latency (ms)             | 79.2     | 80.1         | 1.012 |
| Server memory, peak RSS (MB) | 480.4    | 475.4        | 0.990 |

## 0.7.1 (2026-10-24)

### Fixes

- **ui,web:** live demos for VirtualList, VirtualGrid and VirtualTable; their containers keep the caller's style (TASK-565) (ff5a9436)
- **core:** a keyed row's in-place change reruns a binding already queued as maybe stale (TASK-567) (9922eddc)
- **compiler:** attach next to a spread applies on its own; guard nullish spreads (2f260c71)
- **dom:** spreads run attach and never write functions as attributes (a0a91af1)

### Performance

- **islands:** preload the chunks islands import, after the stylesheets (TASK-566) (5c5ccb9b)

### Scale

The large-app benchmark (1,500 routes, 5,000 components), working tree against v0.7.0 (fc8f673c), medians of 3 rounds on Apple M1 Max (10 cores, 32 GB, darwin 27.0.0 arm64, Node v26.8.1). The release gate stops at a ratio above 1.2.

| Metric                       | Previous | This release | Ratio |
| ---------------------------- | -------- | ------------ | ----- |
| Production build (ms)        | 36734.7  | 31228.1      | 0.850 |
| Dev cold start (ms)          | 1025.6   | 1146.5       | 1.118 |
| HMR latency (ms)             | 81.3     | 78.6         | 0.967 |
| Server memory, peak RSS (MB) | 525.9    | 523.9        | 0.996 |

## 0.7.0 (2026-10-24)

### Breaking changes

- **dom,compiler:** keyed rows keep their DOM when the item changes; the key decides identity (TASK-554) (62f6d919)
- **vite:** islands load a ?client script they only call conditionally on the first call (TASK-551) (13f24aed)
- **dom:** native listeners run inside a batch, as delegated handlers do (TASK-548) (4cc94ccd)
- **router:** beforeNavigate reports link clicks on MPA pages, and a cancel keeps the page (TASK-549) (8ae15985)

### Features

- **compiler:** row keys read destructured params, the index and nested arrows; LUM2008 for keys it cannot compile (TASK-553) (54f885e0)
- **compiler:** LUM2001 reports copies of accessor props and of the router's URL (TASK-536) (9a0b344b)
- **cli:** agent files teach ?client scripts and stay oxfmt-stable (TASK-518, TASK-503) (945247d3)

### Fixes

- **deps:** fast-uri 3.1.9 in the CLI's tree (TASK-557) (f45b9b9c)
- **release:** a blank line before the changelog's Scale section (d9cb641f)
- **deps:** zod 4.6.7, ip-address 10.7.4 and body-parser 2.4.0 for three advisories in the CLI's dependencies (75f7c446)
- **vite:** build all client scripts of a package that resolves by environment (TASK-542) (b852ec65)
- **vite:** build only the client scripts of package modules the app uses (TASK-542) (d46b0487)
- **create:** the terminal test answers the @lumiose/ui question now that it is on npm (TASK-389) (350467cc)
- **svg:** drop XML comments in <style> and URLs in CSS image() (TASK-532, TASK-533) (5f6f238a)
- **compiler:** LUM2001 reports a signal's value copied into a local (TASK-529) (8e039d1e)
- **dom:** drop the strict-CSP style hook on hydration so removed properties unset (TASK-526) (92ad33d6)
- **dom:** replay each held island event on its own (TASK-534) (3571ebd0)
- **server:** warn for privateKey, passwords, ssn, iban and sessionId FormData names (TASK-535) (df14a88c)
- **web:** UiDemo branches in its JSX, no LUM2003 (TASK-528) (e4cb2ee2)

### Performance

- **bench:** rows A/B of re-derived keyed rows and a keyed jsfb variant (TASK-555) (2d5d62ad)

### Scale

The large-app benchmark (1,500 routes, 5,000 components), working tree against v0.6.0 (fcbf8cf6), medians of 3 rounds on Apple M1 Max (10 cores, 32 GB, darwin 27.0.0 arm64, Node v26.8.1). The release gate stops at a ratio above 1.2.

| Metric                       | Previous | This release | Ratio |
| ---------------------------- | -------- | ------------ | ----- |
| Production build (ms)        | 28357.7  | 28391.8      | 1.001 |
| Dev cold start (ms)          | 951.8    | 948.1        | 0.996 |
| HMR latency (ms)             | 85.4     | 83.3         | 0.976 |
| Server memory, peak RSS (MB) | 524.5    | 524.1        | 0.999 |

## 0.6.0 (2026-10-23)

### Breaking changes

- **core:** run the effects queued in a flush before the render work their writes trigger (TASK-527) (ddb80552)

### Fixes

- **router:** keep ; escaped in readable query strings (0.6.0 security review) (1dc5910c)

### Scale

The large-app benchmark (1,500 routes, 5,000 components), working tree against v0.5.1 (121c124b), medians of 3 rounds on Apple M1 Max (10 cores, 32 GB, darwin 27.0.0 arm64, Node v26.8.1). The release gate stops at a ratio above 1.2.

| Metric                       | Previous | This release | Ratio |
| ---------------------------- | -------- | ------------ | ----- |
| Production build (ms)        | 28493.2  | 29128.7      | 1.022 |
| Dev cold start (ms)          | 976.1    | 981.9        | 1.006 |
| HMR latency (ms)             | 81.1     | 82.2         | 1.013 |
| Server memory, peak RSS (MB) | 526      | 525.3        | 0.999 |

## 0.5.1 (2026-10-23)

### Features

- **compiler:** LUM2003 warns on prop reads and sees locals and switch (TASK-523, decision-77) (a6cd6985)
- **site:** the showcase links the Dotmatrix apps' own pages, and their old URLs redirect there (TASK-490, decision-73) (9675270e)

### Fixes

- **svg:** fail closed on deep CSS and on escapes that hid a url() (TASK-499) (6be4fb1e)
- **server:** strict-CSP style rules weigh two ids, share one rule per block and isolate uncertain url( (TASK-521, TASK-497) (71a16df3)
- **router:** searchParams.set() leaves : , / @ and other query-safe characters readable (TASK-525) (05800254)
- **dom:** island loader runs events that arrive before the replay after the held ones (TASK-508) (eebdf4c5)
- **server:** clones of a bounded request keep the body limit for json() and text() (TASK-500) (d7bd6c5d)
- **vite:** dev content and style loads respect server.fs.allow (TASK-498) (a86cca36)
- **server:** secret-name warning splits camelCase names and knows pwd (TASK-501) (afd9cd1e)
- **jsx:** type <meta property> and focusable on SVG elements (TASK-524) (13d818bd)
- page titles and the docs' prev/next links break long words at 320 px (TASK-505) (45194365)

### Performance

- **dom:** a new row that renders several nodes goes in with one insertion (TASK-522) (68ed5a16)

### Scale

The large-app benchmark (1,500 routes, 5,000 components), working tree against v0.5.0 (13be67c4), medians of 3 rounds on Apple M1 Max (10 cores, 32 GB, darwin 27.0.0 arm64, Node v26.8.1). The release gate stops at a ratio above 1.2.

| Metric                       | Previous | This release | Ratio |
| ---------------------------- | -------- | ------------ | ----- |
| Production build (ms)        | 27592.1  | 27912.1      | 1.012 |
| Dev cold start (ms)          | 963.8    | 933.7        | 0.969 |
| HMR latency (ms)             | 80       | 81.7         | 1.022 |
| Server memory, peak RSS (MB) | 528.5    | 528          | 0.999 |

## 0.5.0 (2026-10-21)

### Features

- **web:** hero reads 'from static pages to full-stack apps' (TASK-483) (161550c9)
- **web:** hero says what Lumiose is, one component model from static pages to SPAs (TASK-483, decision-74) (7b2de99f)
- **content:** .html scripts load through ?client, without the island runtime (TASK-283) (e28dbbc6)
- **web:** label Astro's comparison row as measured, with Preact islands (TASK-482) (9f8a58de)
- **vite:** share a route group's CSS in a second stylesheet file (TASK-285) (d57d6bc2)
- **vite:** warn which page renders a component whose client script the build did not build (TASK-463) (968a831e)
- **web:** DocsSearch on @lumiose/ui's Autocomplete (TASK-421) (d19d8db0)
- **web,site-kit:** the sites use @lumiose/ui's Tabs and Toggle (TASK-362) (99443055)
- **cli:** lumiose check type-checks the .stsx of installed Lumiose packages (TASK-398) (db09fc6f)
- **vite:** pre-bundle the CommonJS dependencies of Lumiose packages (TASK-399) (c63cd5df)
- **vite:** summarize the compiler warnings of installed Lumiose packages (TASK-397) (11803f57)
- **web:** /ui pages and live demos for Context Menu and Drawer (TASK-378, TASK-382) (a513cee6)
- **web:** /ui pages and live demos for Collapsible, Accordion and Toast (TASK-370, TASK-371) (d5b39366)
- **web:** a /ui section for the @lumiose/ui docs, with live demos (TASK-387) (fb3a4ff4)
- **create:** offer @lumiose/ui with --ui, hidden until it is public (TASK-393) (bc3c1352)
- **cli:** agent-ready @lumiose/ui docs (TASK-393) (c5dfea39)
- **vite:** compile Lumiose packages installed in node_modules (TASK-390) (2c2a9530)
- **app:** the ?client import for scripts of server-rendered components (TASK-354, decision-63) (58e44723)
- **release:** release @lumiose/ui outside lockstep with its own version and changelog (TASK-333) (0bd2256a)
- **compiler:** bind:x on components and custom elements (TASK-360) (8ae27df7)
- **app:** ship client scripts of server-rendered components with the pages that render them (TASK-354) (62ab8998)
- **router:** searchParams.set() loads the page by default in islands; { shallow: true } opts in (TASK-352) (3a8346ed)
- **router:** shallow URL state for islands of MPA pages: searchParams() and searchParams.set() (TASK-351) (b63a3e83)
- **router:** announce client navigations and match the Navigation API focus reset in the History fallback (TASK-345) (8cb4d95c)
- **vite:** in-page dev inspector and lumiose({ inspector }) (TASK-341) (fb6274a8)
- **app:** response().setStreaming(false) and lumiose({ streamTimeout }) (TASK-340) (c46fe06a)
- **dom,compiler:** dev hook registry and source locations for the in-page inspector (TASK-341) (4791c181)
- **css:** pass Tailwind v4 at-rules through style blocks without LUM3015 (TASK-339) (67203834)
- **release:** the scale gate in release:version (TASK-320) (873466dd)
- **web:** fullstack comparison method and data page (TASK-317) (e969385d)
- **dom:** client onError and instrumentations of src/instrumentation.client.ts (TASK-299) (e3b4ed17)
- **vite:** createDevHandler() mounts lumiose dev in your own server (TASK-300) (d8689ab7)
- **actions:** submission() for per-instance form submissions (TASK-297) (d7f1655e)
- **bench:** the keyed entry for upstream js-framework-benchmark, checked with krausest's rebuild-ci (TASK-316) (f20a45c3)
- **app:** src/instrumentation.client.ts runs before hydration on every page (TASK-295) (bf2c8100)
- **dom:** custom element props go to their properties; Custom Elements Everywhere 100 (TASK-326) (428cdc28)
- **create:** strict CSP in every template (TASK-315) (659b7336)
- **server:** src/instrumentation.server.ts on every host, onError on adapter-node (TASK-298) (c3990655)
- **router:** beforeNavigate and afterNavigate (TASK-296) (ca5d377e)
- **app:** folder middleware.ts and ctx.route (TASK-294) (51cf817a)

### Fixes

- **dom,server,compiler:** a spread never writes srcdoc (TASK-496) (a6ba7dfa)
- **compiler,server:** script and style text opens no tag inside svg or math (TASK-495) (c989112d)
- **compiler:** a written innerHTML or textContent next to a spread applies as written (TASK-478) (6f3eaf7a)
- **compiler:** script and style text is raw text that cannot end its element (TASK-472 L7) (1628649d)
- **server:** lint of the strict-style closer; docs: safe JSON-LD in a script (TASK-472) (e91d2623)
- **compiler:** LUM2001 and LUM2005 see JSX spreads (TASK-466) (7cd6facf)
- **server:** harden body limits, strict styles and the strict policy (TASK-472 L3-L6) (bfd1e764)
- **svg:** imported icons load nothing from outside the file, and content imports escape SVG style text (TASK-474) (5c07b95c)
- **dom:** Dynamic applies its innerHTML and textContent props itself, as the server does (TASK-470) (c8c5137d)
- **svg:** an animation's safety is read from every spelling of its attributes, so a decoy cannot let an animation of href through (TASK-468) (ffba6dd9)
- **server:** warn in development when a serialized FormData carries a secret-looking name; the docs echo an explicit record of fields (TASK-471) (f22663dc)
- **i18n:** the missing-translation redirect never leaves the site (TASK-469) (f154d8f6)
- **dom:** a spread never writes innerHTML or textContent, as on the server; Toast passes only allowlisted actionProps (TASK-470) (26436413)
- **server:** open a static file on the first read, so an unread response holds no handle (TASK-476) (c48b2b81)
- **compiler:** render children carried by props, read them where inserted (TASK-347, TASK-348, TASK-349) (f7568fc7)
- **vite:** production CSS targets Safari 17.5, so light-dark() follows a forced color-scheme (TASK-441 M37) (3e13ecea)
- **dom:** live <output> content survives a form reset in Firefox and WebKit (TASK-425) (233d2d4a)
- **web:** a UI example that passes a function prop is an island demo (TASK-423) (94b1a211)
- **vite:** production CSS targets Baseline widely available, so :dir() stays as written (TASK-422) (0db7397b)
- **compiler:** a fragment's single dynamic item claims in order, as an insertValue range (TASK-415) (6480b53f)
- **dom:** two-way bindings apply the previous value written back before the flush (TASK-388) (bc4dc33f)
- **dom:** Dynamic's content keeps the server's instance paths while hydrating (TASK-412) (dda1e5ee)
- **dom:** selectors evaluate their source when a row reaches the comparison (TASK-402) (784d459c)
- **compiler:** a member call on an imported module is a factory call for LUM2001 (TASK-401) (02e63dde)
- **dom:** remove the attribute behind a number property set to nullish (TASK-407) (912de956)
- **dom:** hot-wrapped components render at once, so hydration claims in order (TASK-403) (1e21e170)
- **web:** inline code breaks on phones; reflow check and screenshots for /ui (TASK-387) (676649b3)
- **build:** keep the runtime off pages without islands when instrumentation.client.ts uses import() (TASK-346) (210c85c9)
- **router:** leave fragment navigations to the browser in the History fallback (TASK-350) (5c0a82ab)
- **app:** hold the parser after linked stylesheets so a reload keeps its scroll position (TASK-278) (83b1ec9f)
- **app:** the Origin check compares ports after scheme defaults (TASK-344) (bf4ced12)
- **compiler:** no data-lumiose-source on elements that render no box (TASK-341) (f4095b4c)
- **dom:** guard inspector hooks with import.meta.env?.DEV so multi-chunk builds drop them (TASK-341) (be3379a9)
- **build:** link the stylesheets another plugin renamed after Lumiose (TASK-342) (5e33e574)
- **cli:** lumiose lint leaves node_modules out of oxlint's walk (db9c74c3)
- **server:** leave object and array props of custom elements out of server HTML (TASK-337) (0d65dc68)
- **jsx:** type *.module.css imports as class maps (TASK-334) (60445f1b)
- **app:** keep RequestContext<P> assignable to RequestContext (TASK-294) (e5ae9c43)
- **dom:** report island load and hydration failures, keep their events (TASK-305) (0b2cb90e)
- **ci:** typecheck the Paraglide example before the parallel run, so the busy macOS runner no longer hits its 30s project-open limit (TASK-292) (f57dfba6)
- **adapter-vercel:** commonAncestor stops at the filesystem root, so the Windows CI test no longer loops forever (TASK-291) (eb9b353b)

### Performance

- **vite:** precompress in parallel, starting during the server build (TASK-288) (4fac89e7)

### Scale

The large-app benchmark (1,500 routes, 5,000 components), working tree against v0.4.0 (9702f55e), medians of 3 rounds on Apple M1 Max (10 cores, 32 GB, darwin 27.0.0 arm64, Node v26.8.1). The release gate stops at a ratio above 1.2.

| Metric                       | Previous | This release | Ratio |
| ---------------------------- | -------- | ------------ | ----- |
| Production build (ms)        | 53569    | 27854.6      | 0.520 |
| Dev cold start (ms)          | 933.5    | 950.9        | 1.019 |
| HMR latency (ms)             | 80.7     | 79.2         | 0.981 |
| Server memory, peak RSS (MB) | 493.5    | 502.4        | 1.018 |

## 0.4.0 (2026-10-14)

### Breaking changes

- **vite:** SVG components only through ?component, from the project or node_modules (TASK-270) (7421bcc9)

### Fixes

- **web:** a zero bar is empty for every stack, Lumiose's included (TASK-274) (173e6c48)

## 0.3.0 (2026-10-13)

### Breaking changes

- **adapters:** named exports only (TASK-175) (6ddc708c)
- **routes:** Next.js App Router file conventions (TASK-253) (0a459fda)

### Features

- **web:** generate the README's benchmark numbers from the committed results (TASK-269) (19cda157)
- **bench:** same-browser alternating jsfb A/B, pnpm bench:jsfb:ab (TASK-245) (45d0356d)
- **router:** SPA navigations update the hreflang alternates and the canonical (TASK-263) (03b2e4f4)
- **build:** name route modules' chunks and stylesheets after their route folder (TASK-260) (558126ec)
- **dotmatrix:** recompose Rival Clash, Last Stand, Lantern Night, Bumbling Along and Roll the Credits; every demo passes the composition check (TASK-187) (762a8e1a)
- **examples:** bookshelf book page as a reader-independent shell with per-reader holes (TASK-236) (c118855c)
- **compiler:** publish a linux-arm64-musl binary from release runs (TASK-258) (d8c34fd2)
- **i18n:** alternates(pattern, params), routes' locales in lumiose routes, locale() typed undefined without i18n (TASK-261) (b5670dde)
- **examples:** ssr-i18n-paraglide and ssr-i18n-i18next, a translated site with locale routing (TASK-255) (434b0cd6)
- **examples:** ssr-realtime with server-sent events and WebSockets, and the realtime guide (TASK-251) (e22a539e)
- **i18n:** locale routing with lumiose({ i18n }) and lumiose({ site }) (TASK-254) (b22b4915)
- **dev:** patch server-rendered pages in place after server-only edits (TASK-148) (9bd0ef1f)
- **examples:** ssr-auth with Better Auth and Prisma, and the authentication guide (TASK-250) (2e534c24)
- **adapters:** Cloudflare, Vercel and Netlify deploy adapters (TASK-175) (955b8045)
- **runtime:** viewTransition() and <ViewTransition>, SPA navigations in view transitions (TASK-252) (9417918a)
- **runtime:** useId() with server/hydration parity and idPrefix (TASK-247) (94e8629b)
- **app:** one web-standard fetch handler for the server build, with ctx.platform (TASK-248) (c68a4769)

### Fixes

- **static:** servers and deploy adapters cache exactly the files the build hashed (TASK-201) (b078c8a1)
- **static:** immutable caching for hashes with - and _, and a build warning for public files that look hashed (TASK-201) (86f6dc62)
- **head:** SPA navigations bring back the document's head defaults (TASK-256) (0cb1783b)
- **i18n:** a prefetch never keeps a locale detection decision (TASK-254) (6af11f14)
- **app:** carry trailingSlash in a global define too, read through a checked accessor (TASK-254) (cd7759b5)
- **i18n:** carry the locales in a global define, which Vitest keeps per project (TASK-254) (486a5bde)
- **examples:** rate-limit sign-in form actions in ssr-auth (TASK-250) (78c650fa)
- **vite:** HMR entry wrapper forwards render() options such as idPrefix (TASK-257) (eba439cf)
- **app:** the page's <Title> and <Meta> replace the document's own head tags (TASK-238) (7b8e0449)

### Performance

- **dom:** insert writes numbers to the DOM unconverted (TASK-267) (ce09eb3e)
- **dom:** setText writes numbers to the DOM unconverted (TASK-245) (8ebf8cfc)
- **router:** the SPA entry passes followLocaleLinks only with i18n (TASK-263) (a7d7c135)

## 0.2.0 (2026-10-12)

### Breaking changes

- approved API renames and the <Ctx value> provider (TASK-191.1) (c07d91e)

### Features

- **web:** closing heading 'Enlighten your next project.'; Astro's server-page JS is measured on its port (TASK-240, TASK-242) (a4198c0)
- **web:** server speed columns (renders/s, req/s) in the stack table, new hero H1, eyebrow and meta description (TASK-240) (1fc11e8)
- **bench:** register the Astro app in the harness and the viewer (TASK-242) (bc37f1b)
- **bench:** Astro port of the fullstack Tracker app (TASK-242) (ad6f7ea)
- **bench-ssr:** Preact, Astro and Remix 3 entries in the SSR benchmark (TASK-241) (c595508)
- **web:** serve the site's mounted apps under lumiose dev, and link the showcase screenshots (TASK-239) (6ab59d9)
- **web:** stack table lists Lumiose first, then stacks by npm downloads; flat tint on Lumiose's row (TASK-213) (f3d18c3)
- **web:** landing redesign: night stage with a WebGL light field, stack table, four sections (TASK-213) (8d62e19)
- **web:** live, editable .stsx demo on the landing, with static tabs without JavaScript (TASK-211) (7daad9e)
- **examples:** prerender every Dotmatrix route and hydrate it (TASK-218) (55f381e)
- **bench:** count the packages each production server loads at runtime (TASK-230) (fe8db4c)
- **bench:** Remix 3 port of the fullstack Tracker app (TASK-205) (d7c3b19)
- **examples:** prerender the chiptune tracker; browser state restored after hydration (TASK-217) (58ad190)
- **bench:** Nuxt port of the fullstack Tracker app (TASK-204) (3d1ed49)
- **bench:** Vue and Preact jsfb entries, latest pinned framework versions, Solid 2 RC entry (TASK-206, TASK-225) (3f534a9)
- **cli:** lumiose routes reads lumiose({ prerender }) and marks prerendered spa pages (TASK-227) (c690935)
- **app:** layout-level export const prerender applies to the spa pages below it (TASK-229) (56525de)
- **site:** /showcase and /demos URLs, sitemap, lossless redirects from /examples (TASK-215) (d218d14)
- **bench:** SvelteKit port of the fullstack Tracker app (TASK-203) (4c6735a)
- **web:** serve the playground as the /playground route of the website (TASK-214) (061811f)
- **bench:** SolidStart port of the fullstack Tracker app (TASK-202) (8db9c45)
- **app:** prerender spa routes at build time with export const prerender (TASK-216) (f8e5d5f)
- **app:** isServer, query function context, fetchJSON cache: "no-store" (TASK-199) (9c7a8df)
- **app:** keyed async cache: deduped fetchJSON, query(key, fn), targeted invalidate (TASK-195) (f413572)
- **vite:** name scoped state where client code reaches it; fresh per test under Vitest (TASK-193) (4f1218f)
- **core:** defineState, scoped state sent with the page (TASK-193) (ac9b4ce)
- **query:** @lumiose/query adapter over @tanstack/query-core (TASK-197) (bf0724a)
- **core:** optimistic values that roll back when the promise fails (TASK-196) (5c847b9)
- **core:** reconcile patches fresh data into a store in place (TASK-192) (7e956d2)
- **site:** GitHub link in the header and landing; 'Made with Lumiose' link back to the site in every published demo (TASK-188) (b5e68fc)

### Fixes

- **compiler:** create fragment items in document order, dynamic ones as insertValue blocks (TASK-234) (fd9bbce)
- **router:** a hydrating SPA 404 renders the page its URL matches, with no 404 flash (TASK-231) (873fad4)
- **site-kit:** tabs name their panels only once the panels have ids; header line as a border image (TASK-219) (b91cee2)
- **bench:** controlled status select in the Nuxt app (TASK-204) (b01824b)
- **bench:** restore RESULTS.md, overwritten by a local TASK-200 run in the reformat commit (9df6bf6)
- **query:** lumiose is a peer dependency so apps keep one runtime; drop the coined ReconcileOption export (TASK-197) (f058486)
- **server:** islands render without page context during SSR, matching hydration (TASK-194) (dfc1f41)
- **release:** pack:check skips npm's dry run for published versions; release:version updates the loader and llms docs (TASK-183) (13ad897)
- **release:** llms.txt and the napi loader follow v0.1.0; the compiler version test reads package.json (bf6c7cb)

### Performance

- **compiler:** server templates inline ssr()'s synchronous concatenation, +8% SSR renders/s (TASK-246) (f6eee54)
- **server:** string fast path in insertText, +0.6% SSR renders/s (TASK-246) (c7db56b)
- **dom:** exact fast paths for the unsafe URL check, +2.6% SSR renders/s (TASK-246) (2c56891)
- **app:** fetchJSON follows the islands chunking rule; only its cache gate stays in the runtime chunk (TASK-233) (3edb233)
- **vite:** keep runtime that one island imports in that island's chunk (TASK-228) (48ff6ce)
- **app:** leave the keyed cache out of apps without runs (TASK-200) (af7e5e8)
- **dom:** fold frame code out of bundles without islands hydration (TASK-200) (2d276b0)

## 0.1.0 (2026-10-10)

### Breaking changes

- rename Lumen to Lumiose (TASK-182, decision-30) (477c467)

### Features

- **demo:** pnpm demo lists and starts every HTML-serving package (picker, fuzzy names, --list, --prod, --port, --open) (TASK-184) (0d7bdb5)
- **evals:** complete option-C matrix results, 120/120 (TASK-40) (e2206ae)
- **dotmatrix:** "Lines", the author's piano score arranged as a demo song (TASK-181) (26091b8)
- **evals:** option-C matrix results (116/120 runs, all pass; 4 blocked by Claude quota) and stop on quota errors (TASK-40) (2822856)
- **dom,dev:** hot-registered components stay hot when hydrated in islands and the SPA's first page (TASK-146) (a07d608)
- **compiler,check:** LUM4004 for browser globals evaluated at module scope of server-graph modules (TASK-178) (034ae21)
- **evals:** vendor snapshot from the pinned commit with its own napi build; smoke results (5 tasks x 4 models, 20/20) (TASK-40) (d3d4819)
- **compiler,vite,dom:** component-level hot updates in dev via lumen/dom/hot; siblings keep their state (TASK-146) (9eec076)
- **evals:** results viewer and doc-5 (agent eval suite spec) (TASK-40) (fdb3da7)
- **vite:** envPrefix PUBLIC_ and dev fs.deny of server-only files by default; LUM4003 in workers; bypass regression tests (TASK-170, decision-29) (a393d98)
- **evals:** 13 more tasks (20 in all, each validated), solution scripts in validate (TASK-40) (afbc193)
- **evals:** agent eval suite runner, isolated offline projects, Claude Code and Codex adapters, grading, 7 validated tasks (TASK-40) (e53b3da)
- **dev,dom:** lumen dev hot-swaps edited islands in place on SSR pages (TASK-147) (ba772c3)
- **tooling:** @lumen/eslint-plugin (compiler diagnostics for oxlint JS plugins and ESLint, .stsx processor) and @lumen/prettier-plugin (.stsx) (TASK-41) (e223261)
- **examples:** spa-chiptune cross-origin isolated on GitHub Pages through a first-party service worker (TASK-172) (ed68ecc)
- **security:** lumen({ limits }) and route limits, default nosniff/referrer headers, 32-byte cookie secrets, adapter-node symlinks option (decision-29, TASK-167) (9223fab)
- **bench:** interleave server rounds across apps with cool-down and idle check; viewer shows spread (TASK-154) (f0d3b39)
- **site:** spa-dotmatrix on Pages, 'Made with Lumen' examples showcase with screenshots; playground assets write the generated tsconfig first (fresh checkouts, TASK-163) (472cbae)
- **site:** publish the serverless examples and benchmark UIs on GitHub Pages; Examples and Benchmarks sections (TASK-163) (569eb52)
- **examples:** serve the static examples below a base (LUMEN_BASE), journal assets and feeds base-aware (TASK-163) (82d8288)
- **examples:** dotmatrix Export code and Copy code wherever code is shown; V-I turnaround cadence (TASK-159) (6bc240e)
- **examples:** dotmatrix recomposes Sanctum of Light, Echo Cave and Wild Encounter; composition check (TASK-158) (8243caa)
- **examples:** dotmatrix Studio Grid|Code view, song music macros, read-only built-in code, decluttered Song card (TASK-157) (feacb05)
- **examples:** dotmatrix driver-code editor, 20 creatures, 5 SFX and 7 demo songs (TASK-155, TASK-156) (e600d80)
- **compiler,dom,server:** strict CSP nonces JSX script/style and applies static style strings through rules/CSSOM (TASK-142, decision-27) (af9e344)
- **examples:** dotmatrix creature voices rebuilt from the cry idiom (TASK-153) (30eebf9)
- **examples:** dotmatrix Creatures page, sound sheets in the studio and My sounds (TASK-143) (d44401b)
- **build,adapter-node:** NODE_ENV defaults to production for built servers and lumen preview, explicit values kept (TASK-149) (2b0de39)
- **bench:** dev/build/prod env on every metric (results schema 2), production servers verified NODE_ENV=production and uncompressed, viewer grouped by Development/Production (TASK-145) (92daafd)
- **examples:** dotmatrix sound sheets and creature voices model (TASK-143) (18685d6)
- **app,vite:** lumen({ csp: "strict" }) end to end; the sample apps run under it (TASK-138) (c292617)
- **app,build:** lumen({ headers }) in dev, preview, adapter-node and _headers; static builds skip dist/server and preview without the adapter (TASK-125) (19142b5)
- **check,lsp:** project-wide LUM4003 and LUM3012 in lumen check and the language server, contract hovers on JSX expressions (TASK-137) (0167915)
- **app,server:** per-response CSP nonces and hash policies for strict CSP (TASK-138) (1e18311)
- **examples:** spa-dotmatrix, a Game Boy chiptune studio on the vendored gbapu engine (TASK-133) (6bf2a11)
- **app,types:** ActionData<typeof actions> helper type; decision-26 §1 amended (actionData told apart by shape) (1e30d94)
- **agents,create:** --mcp registers lumen mcp for Claude Code (.mcp.json) and Codex (.codex/config.toml) (TASK-131, decision-26 §5) (e35c61c)
- **bench:** quick three-app smoke run; dependency count from node_modules, sizes without .br/.gz (TASK-111) (8458775)
- **app,types:** route-literal PageProps/LayoutProps and context types, actions typed from typeof actions (TASK-127, decision-26 §1) (7ccd089)
- **compiler:** isolated maybe-text children compile to a template text node written by insertText (TASK-65) (596bfbd)
- **bench:** time-stamped result files, source size with shared UI breakdown, Next telemetry off (TASK-111) (7a31acc)
- **adapter-node:** brotli/gzip compression — precompressed .br/.gz statics from lumen build, streamed on-the-fly compression of app responses, compress: false opt-out (TASK-121) (f2c577f)
- **check,lsp,mcp,docs:** diagnostics polish from the DX review: no TS noise in raw-CSS blocks, syntax-error note, stackless LUM build errors, lumen docs hints, *.css in lumen/env, export-name docs lookups, MCP render strip (TASK-122) (02559b2)
- **compiler,vite,check:** server-rendered pages read their own props without LUM2001, from the route mode (TASK-109) (1461080)
- **router,server:** route() returns the matched route pattern; chiptune nav uses it (TASK-128) (3f6a6a5)
- **bench:** Tracker app in Next.js 16 App Router (TASK-114) (c099d58)
- **check,lsp:** report non-serializable island props as LUM4002 at check time (TASK-119) (fae48b8)
- **content:** .md modules export headings (TASK-129) (4ae3a80)
- **bench:** static results viewer with run comparison; HMR probe watches the app footer (TASK-111) (e3c29e0)
- **bench:** Tracker app in React Router framework mode; react-ui follows the suite's markup (TASK-113, TASK-110) (e975165)
- **vite,check:** enforce LUM4003, server-only modules fail client graphs in dev/build and are reported by lumen check (TASK-116) (5aed23a)
- **css:** warn on unknown properties and empty values, error on an unclosed { (TASK-120) (0f523e1)
- **size,build:** size fails on the 10 kB hard cap in pnpm check; SPA pages modulepreload their route chunks (TASK-123) (2841919)
- **bench:** Tracker app in Lumen, passes the conformance suite (TASK-112) (a449109)
- **compiler:** execution-contract meta for each JSX expression, opt-in via contract (TASK-63) (2eb5e61)
- **content:** bundle relative asset URLs in .md and .html imports (TASK-107) (130a3a3)
- **bench:** @bench/data, @bench/ui-css and @bench/react-ui for the fullstack comparison (TASK-110) (c444b92)
- **bench:** fullstack harness runner, results writer and viewer server; suite follows @bench/react-ui markup (TASK-111) (d2de153)
- **compiler,vite:** project-wide LUM3012 in lumen build from compile() custom property meta (TASK-62) (a8f30db)
- **content:** reject <script> in Markdown imports with LUM1008 (TASK-108) (66132d7)
- **actions:** a successful submit() invalidates the page (TASK-105) (468d66d)
- **playground:** in-browser .stsx playground at /playground (TASK-58) (1c78453)
- **wasm:** browser build of lumen_wasm with the napi compile options (TASK-58) (53d9ee4)
- **app:** href() follows Vite's base and trailingSlash (TASK-101) (e4d6c25)
- **content:** .md and .html imports as static components (TASK-69) (6802ae5)
- **dom:** insertText, the maybe-text child helper: a text node write with an insert fallback, bound once, and its server hole (TASK-90) (0bb03a9)
- **compiler:** register LUM6001; docs topics are errors/<id> (TASK-53) (6eb7bf0)
- **adapter-node:** headers option; lumen preview sends Vite's preview.headers (TASK-95) (b2467aa)
- **compiler:** forward the caller's $$scope through intermediate components (TASK-92) (060b19f)
- **cli:** new projects' tsconfig extends the generated config (TASK-102, decision-25) (6be381a)
- **compiler:** nested style blocks reach lumen_css as Scope::Subtree (TASK-88, TASK-83) (2eaa68d)
- **router:** <Link prefetch> on MPA pages drives the speculation rules (TASK-100) (9c95696)
- **vite:** lumen({ md, html }) options for .md and .html imports (TASK-69, wiring) (b91fe95)
- **cli:** lumen mcp, a stdio MCP server for agents (TASK-34) (fcc8785)
- **web:** the Lumen website, landing page and docs as a static Lumen app (TASK-57) (8c5b5ed)
- **app:** lumen({ viewTransitions, prefetch }) for MPA navigation (TASK-93) (b19dfb3)
- **svg:** .svg imports as inline components, optimised with OXVG (TASK-70) (efc9fbd)
- **core:** snapshot(value), a deep plain copy of a store for structuredClone/postMessage (TASK-84) (7066c96)
- **check,lsp:** shadow layout from tsconfig rootDirs and a generated tsconfig for .stsx outside src/ and in workspace packages (TASK-73) (048e750)
- **chiptune:** file routes on lumen({ mode: "spa", ssr: false }) with a persistent root layout (TASK-72) (b409f58)
- **examples:** ssg-travel-journal, a static Markdown travel journal (TASK-37, Nova) (eca2f7e)
- **app:** spa pages render as one root island; ssr = false shells; SPA entry in dev and build (TASK-25) (a1ce8d2)
- **router:** lumen/router, the client router of spa routes (TASK-25) (c1f4298)
- **dom:** async runs and resources track a router revision context; MISMATCH shared through hydration.ts (TASK-25) (90ba803)
- **compiler,vite:** package-relative island refs and scope tokens outside the Vite root; scan linked Lumen packages (TASK-74) (1206b5b)
- **css:** value warnings, subtree keyframes, no panics on malformed CSS (TASK-76, TASK-67, TASK-83) (fec22aa)
- **vscode:** server-side snippets, smoke-tested TASK-80 completion, reinstall docs (TASK-80) (25458c7)
- **compiler:** register LUM3017-LUM3019 CSS value warnings, with error pages (TASK-81) (0a0e469)
- **compiler:** nested <style> blocks scope to their enclosing element's subtree (TASK-79) (a903843)
- **vite:** lumen({ mode, ssr, trailingSlash, csrf }) project options exposed as api.options (TASK-77) (a32f5b9)
- **lsp:** subtree-scoped classes, project globals and custom properties (TASK-80) (8d2a13c)
- **bookshelf:** site pages, review and reading-list actions, islands and scoped styles (TASK-36) (d23095c)
- **app:** add the island loader to pages with islands, in dev and build (TASK-36) (2dca70e)
- **examples:** spa-chiptune playable tracker, synth worklet, mixer, demo song (TASK-35 WIP, Spark) (c8e25be)
- **cli:** coherent lumen CLI with JSON envelope, typegen, routes (TASK-28); create-lumen templates and lumen agents init (TASK-33 WIP) (Beacon) (9de0ead)
- **dom:** hydration claim cursor, hydrate(), island loader (TASK-18 WIP, Spark) (3543dcd)
- **compiler:** CSS manifest (TASK-19), parentless branch/list codegen (TASK-50); WIP: row-data hoisting (TASK-65), vitest browser conditions (TASK-54) (Photon) (ced08a5)
- **site-kit:** shared website design system as .stsx components with light/dark tokens, islands and showcase (TASK-59, Halo) (2e483f7)
- **tooling:** resolve imported $ constants in lumen check and the language server (ModuleHost) (TASK-66, Beacon) (7b743f5)
- **app:** lumen build with prerendering, base/trailingSlash, adapter-node, preview (TASK-26 pending CSS links); SSR throughput benchmark (TASK-20) (Nova) (df473d6)
- **compiler:** CSS integration ($ref folding incl. imported consts, scope tokens, css/cssDeps output) and CSS virtual modules with CSS-only HMR (TASK-45); implicit tbody, select value SSR, hoisted async declarations (TASK-52) (Photon) (7256839)
- **tooling:** compiler diagnostics in lumen check and the language server, TS 7 crash recovery, cross-file global classes, CSS symbols (TASK-48, Beacon) (10dedef)
- **css:** fold constant math in custom property values (TASK-55, Halo) (c7d31f5)
- **app:** lumen dev server on Vite environments, node HTTP bridge, first ssr-bookshelf pages (TASK-24); server hydration markers, slot dedup, fetchJSON lifetime (TASK-47) (Nova); lumen docs/explain wiring (Beacon) (9bdaa21)
- **compiler:** async components ($async, $await rewrite) and island call sites with virtual:lumen/islands manifest (TASK-15, Photon) (8f873dc)
- **examples:** ssr-bookshelf data layer on node:sqlite (TASK-46, Nova) (63b1391)
- **tooling:** VS Code extension, lumen lint and lumen fmt (TASK-30, TASK-31, Beacon) (e32e240)
- **compiler:** server codegen and the lumen/vite plugin with a browser-verified example (TASK-14, TASK-11, Photon; TASK-15 in progress) (36642ac)
- **css:** lumen_css crate: placement scopes, selector rewrite, $ref substitution, Lightning CSS, composed source maps (TASK-10, Halo) (fd6c47f)
- **compiler:** client JSX codegen on OXC with compile() via napi/wasm (TASK-9, Photon) (8ea0d87)
- **language-server:** takeover LSP proxy over TS 7 native LSP with CSS and cross-language features (TASK-29, Beacon); lumen/tooling export (a1bf876)
- **runtime:** interim $async tag on client and server (contract doc-2 §4) (80d12d0)
- **dom:** async components, Suspense, ErrorBoundary, busy/pending, client head (TASK-17, Spark); contract: $async tag (a44c1a5)
- **app:** form actions, CSRF check, JSON enhancement protocol, submit(), fetchJSON in-process SSR (TASK-23, Nova) (908e99c)
- **dom:** client DOM runtime: templates, bindings, delegation, keyed lists, branches, selector (TASK-13, Spark) (1f36c9b)
- **server:** shell-first streaming SSR runtime, islands, serialization; request handler integration (TASK-16, TASK-22, Nova) (14c2797)
- **cli:** shadow TSX sync and lumen check with exact position mapping (TASK-27, Beacon) (000a7d3)
- **compiler:** .stsx scanner and masking with napi/wasm bindings (TASK-8, Photon) (cb84b32)
- **core:** reactive core on the alien-signals algorithm (TASK-7, Spark); contract: $await resume shape (6256a4e)
- **jsx:** camelCase event handler types, events table, typed refs (TASK-43, Beacon) (68ab5b8)
- **app:** request handler, middleware, endpoints, cookies, control flow (TASK-22 partial, Nova); move server runtime ownership to Nova (2397d24)
- **jsx:** JSX types for lumen/jsx-runtime and lumen/env (TASK-42, Beacon) (fe2aef7)
- **app:** file routes, route modes, matcher and typegen (TASK-21, Nova) (2d20174)
- **contract:** compiler-runtime contract (TASK-6) (8d6f867)

### Fixes

- **release:** print and stage release paths with forward slashes on Windows; TASK-39 and TASK-183 done (Photon) (05567d3)
- **compiler:** platform packages keep os/cpu/libc in publishConfig (TASK-39) (983cc10)
- **evals:** vendor the package sources, not the published dist/ (TASK-39) (ad5b6a1)
- **cli:** lumen build's JSON paths are relative between real paths (Windows 8.3 short temp roots) (TASK-161) (be4a565)
- **svg:** the root-element error names the namespace of a prefixed <svg> (TASK-177) (951660f)
- **build,dev,islands:** real project roots (Windows short paths), path-agnostic frames and tests; client:idle hydrates within 2 s (TASK-161) (216b895)
- **size,examples:** forward-slash paths for Windows in the size entry and the islands-e2e loader URL (TASK-161) (c035e8d)
- **ci:** fmt:examples runs lumen fmt --check in-process per example (pnpm exec printed a stray 'undefined' on failure) (TASK-161) (4207961)
- **css,content:** nesting limits, unsafe $ constant values and linear $ lookups (TASK-169) (10a8d67)
- **svg,content:** SVG element/attribute allowlist, depth limit and style escaping; frontmatter **proto** stays data (TASK-169) (d4465d9)
- **vite:** LUM4003 matches real paths case-insensitively, packages outside the root, ?raw/?url queries, new URL(…, import.meta.url) and emitted assets (TASK-170, partial) (0b4fe45)
- **compiler:** LUM1010 for bracket nesting past 1000 levels; napi compiles on a 256 MB-stack thread (TASK-170) (d784d8a)
- **security:** no open redirect via trailing slashes, marker-only CSP hashes, href() dot params, private no-store with nonces, spread drops on*, redirect() schemes (TASK-165) (0156c23)
- **mcp:** render only requests the dev server; compile/components confined to the project root (realpath); tool output marked as data (TASK-171) (5c52c6d)
- **dom,server:** block unsafe URLs in dynamic URL attributes (LUM4009); generic ErrorBoundary errors with a digest in production SSR (TASK-168, decision-29) (ad07006)
- **security:** bounded request bodies (413), 400/405/501 for malformed requests, header rules on normalized paths, static index hardening (TASK-167) (a5b3a5e)
- **security:** request URLs are the origin plus the raw target path; non-path targets get 400 (TASK-164) (9016283)
- **router,actions,dom:** navigate only to http(s) URLs; spread drops lowercase on* attributes (TASK-166) (2415ccd)
- **examples:** dotmatrix Studio detects the code dialect on import, paste and Apply (TASK-160) (0de2ab0)
- **examples:** dotmatrix Creatures intro counts the creatures from the data (TASK-143) (24cd678)
- **dom:** insertText opens its hydration fallback region before evaluating the value, so router outlets claim the server block (TASK-144) (498160c)
- **examples:** dotmatrix panels fit their cards at every width, with a regression test (TASK-143) (27328e0)
- **compiler:** no LUM2006 for .map over a never-mutated module-level const array (TASK-140) (79d829a)
- **check,env:** generated tsconfig sets skipLibCheck so lumen/env and vite/client load together (*.svg default exports collide) (bd53875)
- **dev:** one browser reload per burst of file events; docs: named actions keep query params, error pages render inside their folder's layouts (TASK-139) (9fecdb3)
- **compiler:** notFound(), redirect() and error() are not reactive reads for LUM2001 (TASK-135) (61f0be6)
- **build:** restore the TASK-121 hunks applied out of place in 9a3d567 (786f039)
- **fmt:** dedent <style> CSS before oxfmt so multi-line comments stay put (TASK-134) (82f341b)
- **lsp:** drop CSS-service diagnostics that LUM3014/LUM3017/LUM3020 already report (TASK-132) (54a9a81)
- **build:** write assets only server-rendered modules import to dist/client (TASK-126) (ef314ca)
- **bench:** Lumen filter selects mark the empty option like React; friction notes, TASK-135 (TASK-112) (191c385)
- **compiler:** fold static aria-* and enumerated attributes to "true"/"false" like the runtime (TASK-117) (5588b5d)
- **bench:** Lumen bulk close keeps the list filters through the action URL (TASK-112) (e4fd501)
- **bench:** quote-agnostic HTML probes in the harness and suite (TASK-111) (7e59b48)
- **actions:** MPA submit() no longer reloads; bookshelf toggle updates itself (TASK-118) (f198f65)
- **vite:** LUM3012 check tolerates a stale native binding without customProperties meta (TASK-62) (f0b083f)
- **vite:** CSS HMR of linked .stsx stylesheets re-serves CSS, not the file's JS (TASK-85) (952a909)
- **server:** island records stay inside a custom document's body (TASK-103) (8765707)
- **compiler:** server-only calls are not reactive reads in LUM2001/LUM2003 (TASK-86) (12e58b3)
- **build:** islands of linked packages and bare-name imports preload their chunk (TASK-98) (a22edfc)
- **vite:** skip nested projects when scanning linked packages (TASK-99) (b8176c6)
- **build:** drop the empty-CSS facade chunks of styled islands from client builds (TASK-94) (a1346b9)
- **vite:** write the generated tsconfig on configResolved (TASK-73) (cdb1026)
- **router:** a level that throws while it is first created (redirect(), notFound()) starts empty and the error page or redirect follows (TASK-72) (44dc831)
- **compiler:** class passthrough through helpers, local bindings and rest props (TASK-75) (5c228df)
- **vite:** match style module ids with Vite's ?direct/t= params so SSR pages are styled in dev (TASK-85, Nova) (7edfda0)
- **vite:** Vitest DOM environments get lumen's browser entry; docs drop the workaround (TASK-54) (97f06d9)
- **chiptune:** vertical mixer faders, strip VU meters and silent scope midlines (TASK-35) (38c99e9)
- **css:** clamp negative constant math in non-negative properties, mirroring lightningcss#1329 (TASK-61, Halo) (9620048)
- **server:** client parity for attributes/class/spread; server ref, Portal, Dynamic; submit() busy + FetchError (TASK-44, Nova) (168af7c)

### Performance

- **dom,core:** short internal field names and production error messages; every-export 9.73 kB (TASK-176) (d57a8d7)
- **dom:** list rows reuse insert.ts ranges (renderRange, place, detach) (TASK-176) (a4e0c10)
- **dom:** shorter production message for server-only stubs; Head moves its range with place() (TASK-176, in progress) (f658e16)
- **build:** minify the server output with names kept, -29% on the fullstack bench (TASK-174) (ac42841)
- **dom:** trim hydration under the 2.75 kB soft target; no focus restore now that claiming moves nothing (TASK-173) (d63a8cf)
- **app,adapter-node:** static index at startup, memoized production loadModule, prefetch-marker flag, cached bench DB path (TASK-150) (d6297fd)
- **compiler:** server props evaluated lazily, at most once per instance (decision-28, TASK-151) (ecb44b5)
- **dom:** hydration adopts slots and blocks in place, copies inline slots lazily; LCP no longer re-reported (TASK-152) (315fa41)
- **build:** one shared stylesheet per app, each page's own CSS inline or merged (TASK-121) (9a3d567)
- **bench:** covering index and single-pass dashboard in @bench/data; RR client imports from the DB-free entry; TASK-110/113/114 done (029ff73)
- **router:** load the History API fallback only without the Navigation API; size:apps reports (TASK-106) (f30fea0)
- **compiler:** keep constant attributes before a props spread in the template (TASK-97) (0f11a59)
- **runtime:** pure module-level owners and signals, dev-only island names and router error text; size:apps splits runtime, router and app helpers (TASK-91) (9fa37ec)
- **build:** one client runtime chunk, a smaller preload helper, and SPA builds without hydration when nothing hydrates (TASK-91) (fadbc30)
- **compiler:** cheaper server component calls: literal children and safe props as data, closure-free branch (TASK-78) (2c0d390)
- **compiler:** provably text children between elements become template text nodes (TASK-65) (f34bebe)
- **server:** 1.6x SSR throughput (TASK-71); stylesheet links in builds (TASK-26) (Nova) (3ef14fa)
- js-framework-benchmark harness on krausest's runner, runtime tuning, $async tag dispatch (TASK-12); parentless branchValue/listValue (TASK-49) (Spark) (fa3b40b)
- **runtime:** js-framework-benchmark harness and runtime tuning WIP; typed DEV flag (TASK-12 in progress, Spark) (5ced113)
