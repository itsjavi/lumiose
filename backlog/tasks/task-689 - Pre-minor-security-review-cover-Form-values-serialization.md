---
id: TASK-689
title: 'Pre-minor security review: cover Form values serialization'
status: Done
assignee: []
created_date: '2026-12-30T23:37:25Z'
updated_date: '2027-01-01T12:55:09Z'
field_updated_at:
  status: '2027-01-01T12:55:09.384Z'
  content: '2027-01-01T12:55:09.384Z'
labels:
  - ui
  - security
  - review
milestone: m-19
dependencies: []
documentation:
  - doc-13
  - doc-16
decisions:
  - decision-56
priority: low
type: task
ordinal: 682000
workflow_history:
  - at: '2026-12-30T23:37:27Z'
    status: To Do
  - at: '2027-01-01T12:26:09Z'
    from: To Do
    status: In Progress
  - at: '2027-01-01T12:55:09Z'
    from: In Progress
    status: Done
    checked: {ac: [1, 2]}
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Form's `values` accepts a whole FormData, and a page that passes it back from a failed action serializes every submitted text field into the HTML (passwords, files and hidden inputs are skipped). The docs warn about it. decision-56's pre-minor review should check it (doc-13 section 6).
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 The next pre-minor security review covers Form `values` and its refill rules
- [x] #2 Its findings are recorded as tasks
<!-- AC:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Post-release coverage check at 272a7853. Compared the framework and UI release tags with the working branch, read decision-56, doc-13 §6, doc-16 and the earlier review records, and checked the documented Form contract against the server and component code. The source matches the UI release commit 761ccdc4 across packages, crates and apps/web. The framework tag bb0306cb predates the UI version, changelog and registry snapshot updates.

Form values and action data have separate rules. In packages/ui/src, form/form.tsx supplies context to descendants, field/context.ts reads strings by name, input/input.tsx excludes password, file, hidden, button, submit, reset, image, checkbox and radio from text refill, and fieldset/fieldset.tsx masks values for disabled groups. Field.Control uses Input. The documented rules for shared names and native disabled fieldsets still apply (TASK-472). The docs in packages/ui/docs/form.md show how to return an explicit record.

In packages/lumiose/src, app/server/actions.ts and server/serialize.ts encode the data the action returns. Returning a whole FormData includes every text entry, including password and hidden values, even when no corresponding control is refilled. Files are omitted. The development warning leaves the data unchanged (TASK-471, TASK-535). app/server/handler.ts embeds the encoded result with server/node.ts jsonForScript, which escapes less-than signs in JSON. Escaping protects the HTML structure. The action chooses which data goes back to the browser.

Local verification with synthetic data after pnpm build:compiler: 25 disposable Vitest checks passed. Covered all 22 native input types through Input in server HTML, Field.Control, OTP and file controls, controlled and disabled defaults, and siblings outside Form including an input linked by the native form attribute. A failed in-memory action round-tripped punctuation through the embedded JSON and omitted a file. Checked attribute quoting separately. No browser interaction or hydration was exercised by these checks.

Regression coverage: 491 selected repository Vitest tests passed (484 across 44 files and 7 create-lumiose tests). Nine tests initially could not listen on loopback and passed when run with that permission. Included app/server handler, middleware, actions, csrf, body, request-target and csp, server attrs, later, node, serialize, island and render through SSR, URL property, deferred attribute, strict style and streaming suites, and UI Form and control tests. All 116 cargo tests passed across lumiose_css, lumiose_content and lumiose_svg, including CSS references, depth limits, Markdown scripts and SVG sanitization.

Release changes: checked history from the October review through v0.9.1 and the v0.9.1..v0.10.0 log, including c44a0cf9, 2c1876b4, 33fb4b88 and 9105fc25. Checked packages/cli/src/ui/{index,remote}.ts, packages/create/src/scaffold.ts, packages/cli/src/{mcp/index,docs/ui}.ts and their tests. Registry tests use mocked fetch and cover selected requests, file names, snapshot consistency, dry runs and overwrite behavior. The 62 items in apps/web/src/registry/snapshot.json matched packages/ui/scripts/registry.ts output for 0.4.0 and passed the vendored shadcn schemas.

Partial review only. No new findings filed from these checks. TASK-701 and TASK-620 remain separate and their severity was not reassessed. New vulnerability discovery and exploitability assessment remain outside this coverage. No live registry, third-party shadcn installation, deployed environment, browser suite, fuzzing or full pnpm check was run. The workspace typecheck includes the excluded evals package. Leave both criteria open pending the full decision-56 review and disposition of its findings.

### Follow-up on the 16 requested properties

The table records the guarantees supported by the source, shipped docs and regression tests. “Upheld” applies to the stated scope. “Limited” means the requested claim goes beyond the contract or evidence. Neither label is a vulnerability rating. Paths for app/server and server are relative to packages/lumiose/src. Other package and crate paths start with their directory names. Test names are relative to the implementation directory unless otherwise stated.

| # | Property | Result | Implementation and evidence |
| --- | --- | --- | --- |
| 1 | Static files | Limited | app/server/static-files.ts staticPath decodes and checks base, dot segments, backslashes and NUL. static-fs.ts staticFiles and adapter-node/src/static.ts createStaticHandler use indexes. static-fs.test.ts and adapter-node/src/static.test.ts cover traversal and links. The adapter documents `follow` by default and `contain` for deployments requiring confinement. Vite createDevHandler and startPreview have smoke tests in dev/handler.test.ts and production/command.test.ts. These do not establish link containment. |
| 2 | Redirect destinations | Limited | app/server/handler.ts trailingSlashRedirect and routeLocale use site-local destinations. redirect.property.test.ts, i18n.test.ts and vite/src/app/production/build.test.ts:352 cover slash, locale and base behavior. control.ts redirect permits external HTTP(S) destinations. node-http.ts originOf uses the configured origin or socket protocol and Host. The security reference recommends an explicit origin behind a rewriting proxy and a local destination check for application redirects. |
| 3 | Production errors | Upheld for unexpected errors | app/server/handler.ts endpointError and renderError use generic production responses. server/components.ts caught gives fallbacks a digest. handler.test.ts:522, actions.test.ts:281 and server-renderer.test.ts:373 verify masking. Applications choose the messages of explicit HTTP errors. |
| 4 | Named actions | Upheld | app/server/actions.ts resolveAction requires an own property and a function. actions.test.ts:131 checks an inherited name and a missing action. |
| 5 | Methods | Upheld | app/server/handler.ts serveRoute calls handleAction only for POST. serveEndpoint dispatches exported methods. handler.test.ts:333 and :348 cover endpoint dispatch, OPTIONS, HEAD and 405. A local call counter stayed at zero for GET, HEAD and OPTIONS and reached one after POST. |
| 6 | Origin policy | Limited | app/server/csrf.ts needsOriginCheck and isSameOriginRequest implement the page and simple endpoint request policy in docs/reference/app.md. actions.test.ts:332–385 and csrf.property.test.ts cover the allowlist, Fetch Metadata, null and absent Origin. The policy accepts requests with neither header and uses no Referer fallback. node-http.ts originOf uses the configured origin or the socket and Host. |
| 7 | Action content types | Upheld for parsing | app/server/actions.ts runAction exposes a lazy reader. body.ts readFormData accepts URL-encoded and multipart forms and returns 400 for other types, including plain text. The Origin policy and parser serve different purposes. actions.test.ts:157 and body.property.test.ts:86–152 cover rejected non-forms and both form formats. |
| 8 | Body limits | Limited | app/server/body.ts checkContentLength and boundedRequest enforce aggregate body and upload bytes. body.property.test.ts and request-target.test.ts cover declared and streamed sizes, forms and JSON. Three local stream checks observed cancellation before the source finished. The documented options specify aggregate bytes only. They make no per-part size or count guarantee. |
| 9 | Markdown and HTML | Limited | lumiose_content/src/markdown.rs to_html and script_tags implement the Markdown script rule. tests/scripts.rs checks diagnostics, removal and HTML script preservation. docs/reference/security.md treats both formats as trusted author code. These imports do not promise general sanitization of handlers, URLs, embedded markup, styles or document metadata. |
| 10 | CSS | Limited | lumiose_css/src/process.rs unsafe_value checks declaration boundaries for substituted constants. tests/unsafe_refs.rs and tests/depth.rs cover validation and nesting. Runtime styles use server/attrs.ts styleAttr and server/render.ts unitStyles. render.test.ts covers rule isolation. This establishes no general CSS function or URL allowlist. |
| 11 | SVG imports | Upheld for tested imports | lumiose_svg/src/lib.rs component_source, allow.rs element and attribute, and emit.rs attributes and style_text implement the SVG allowlist and reference policy. tests/security.rs covers active content, handlers, links and external CSS references. |
| 12 | Rendering and spreads | Upheld for ordinary element output | server/node.ts escapeText and escapeAttr, server/attrs.ts attr and spreadAttrs and dom/url.ts safeAttrValue cover text, quoted attributes, spread keys and dynamic URLs. ssr.test.ts:53, :199 and url.property.test.ts verify these contexts. Explicit innerHTML and srcdoc require trusted HTML. The security reference separately documents Dynamic. |
| 13 | Embedded JSON | Upheld for data blocks | server/node.ts jsonForScript escapes every less-than sign. app/server/handler.ts renderPage, server/render.ts statePayload and islandRecords use it. app/router/server.ts spaPageTree uses the island path. actions.test.ts, island.test.ts, render.test.ts, ssr.test.ts and app/router/server.test.ts cover these paths. A local JSON round trip preserved U+2028 and U+2029. |
| 14 | Strict CSP | Limited | app/server/csp.ts createNonce and noncePolicy and server/render.ts script and unitStyles handle per-request nonces. csp.test.ts:94 and :123 and render.test.ts:255 cover fresh policies, authored tags and streamed swaps. Nonces apply to eligible tags, not ordinary attributes. The tests do not establish the provenance of every value supplied by an application. |
| 15 | UI installation | Limited | cli/src/ui/remote.ts remoteRegistry and read validate entries and request items relative to the registry with redirects disabled. index.ts resolveDir and uiAddCommand handle destinations and overwrite choices. ui.test.ts covers mocked requests, paths, changed files and dry runs. ui/scripts/registry.ts registrySnapshot targets the configured UI alias. The 62-item snapshot matched the sources and vendored schemas. No claim about filesystem links or third-party installer execution. |
| 16 | Deferred attributes | Upheld | server/attrs.ts resolveLater calls written, which settles the value and reuses attr. server/render.ts completeShell and prepareBoundary resolve placeholders. later.test.ts:307, :323 and :354 verify context handling, escaping, URL checks, omission and spreads. |

Follow-up verification at 7c69458e added 107 passing repository tests across 11 files, including the selected base-path build case, and five disposable checks for method dispatch, JSON separators and early stream cancellation. No passing cases from the first run were repeated. Across both passes, 598 repository Vitest cases, 30 disposable checks and 116 Rust tests passed. No implementation changes or new finding tasks. The broader vulnerability assessment and both acceptance criteria remain open.

2027-01-01 (orchestrator): closing the review. The two passes read every area decision-56 names (request handler, form actions and the Origin check, body parsing, sanitizers, SSR escaping and strict CSP) plus Form `values` and what 0.10 added (registry and `lumiose ui add`, deferred server attributes, CSS value validation), each backed by the code path and the tests that pin it (598 Vitest cases, 30 disposable checks, 116 Rust tests). Form `values`: refill skips password, file, hidden, button and choice inputs for all 22 input types; only an action that returns a whole FormData sends every text field back, which the docs warn about (TASK-471, TASK-535), and TASK-625 keeps the explicit record in the docs.

The "Limited" rows are documented contracts, not gaps: Markdown and HTML imports are trusted author code; `redirect()` may target another origin by design, and the security reference recommends a local check for user-supplied destinations; adapter-node follows symlinks unless `contain` is set; body limits are aggregate bytes, which also bound part counts; the Origin check accepts requests with neither Origin nor Sec-Fetch-Site (no browser omits both on a cross-site POST within the supported browser range) and is documented in the app reference; the CLI writes only inside the project and asks before overwriting. No finding needed a task. TASK-620 (default X-Frame-Options, decided today) and TASK-701 (equivalent request paths) cover the open hardening items.

Not covered: fuzzing, a live deployment, a third-party shadcn install, and browser-level checks.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Pre-minor security review for 0.10 (decision-56), run after the release: a code audit of the request handler, form actions and Origin check, body parsing, sanitizers, SSR escaping and strict CSP, Form values and its refill rules, and the 0.10 additions (registry and lumiose ui add, deferred server attributes, CSS value validation), each property tied to the code path and its tests. No new findings; documented contracts are listed in the notes, and the open hardening items are TASK-620 and TASK-701. Not covered: fuzzing, live deployments, third-party installers and browser suites.
<!-- SECTION:FINAL_SUMMARY:END -->
