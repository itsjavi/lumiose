# Accessibility

> `@lumiose/ui` targets WCAG 2.2 AA. Its components are tested with axe and the keyboard in Chromium, and in Playwright's Firefox and WebKit builds when the UI changes. No screen-reader pass is recorded yet, and the known gaps below are open.

> **Status, 2026-12-31:** this is a target, not a conformance claim. The claim returns once the
> known gaps are fixed and a screen-reader pass is recorded.

## Who owns what

The components own their semantics, keyboard contracts and behaviour. The default theme owns the
visual criteria: contrast, non-text contrast, a visible focus indicator and target size. When your
own CSS replaces the theme on a part, those criteria are yours for that part.

The tests check each component on its own and in a few combinations, such as a menu inside a
dialog. A screen you build out of several components needs its own checks.

## Coverage matrix

What the end-to-end tests check, as of 2026-12-31. They run in the repository, against the
`examples/ui-e2e` fixture, and the site's own tests run axe on every page of
[lumiose.dev/ui](https://lumiose.dev/ui/) with its live demos.

| Area                 | What is checked                                                                                                                                                                                             | Where                                                       |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Automated rules      | axe-core with the WCAG 2.0, 2.1 and 2.2 A and AA rules (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`), closed and open, light and dark. Results axe marks "needs review" are logged only.         | Most component suites, and every /ui page of the site       |
| Keyboard             | The keys in each page's Keyboard and focus table, after the component's WAI-ARIA Authoring Practices pattern.                                                                                               | The suite of each component that takes keys                 |
| Focus management     | Where focus goes when a popup opens and closes and when a form fails, and that the focus ring has a 3:1 contrast with what is behind it (or that a highlighted item's fill has).                            | Suites of popups, lists and form controls                   |
| Contrast             | Text at 4.5:1, control edges and focus rings at 3:1, in light and dark and in every state, with the default theme ([Theming](theming.md#contrast)).                                                         | axe's colour rules in every suite that runs axe             |
| Forced colours       | State stays visible with a forced palette: a switch's thumb, a pressed toggle, the selected tab, progress and slider values, highlighted items.                                                             | Playwright's emulation; an engine without it skips the test |
| Reduced motion       | Every suite runs with `prefers-reduced-motion: reduce`. Spinner, Progress, Collapsible and Marquee check that their motion stops under it.                                                                  | Every suite                                                 |
| Reflow               | No sideways scrolling and no cut-off content at 320 by 640 CSS pixels, and at 320 by 256 and 1280 by 256 for every fixture page.                                                                            | Most component suites, and a reflow suite                   |
| Text spacing         | No cut-off content with WCAG 1.4.12's line, letter, word and paragraph spacing.                                                                                                                             | Most component suites                                       |
| Target size          | Buttons, links, tabs, inputs, `<summary>`, options, menu items and scroll thumbs are at least 24 by 24 CSS pixels, links inside a sentence excepted. `<select>` and `<textarea>` are not measured.          | Most component suites                                       |
| Right to left        | Arrow keys, placement and sliders mirror inside `dir="rtl"`.                                                                                                                                                | The suites of components with a direction                   |
| Without JavaScript   | What each page's Without JavaScript section says works, with JavaScript turned off.                                                                                                                         | Most component suites                                       |
| Browsers             | Chromium, on the dev server and a production build, on every push and pull request. Playwright's Firefox and WebKit builds on Linux, against the production build, when the UI or what compiles it changes. | CI. A test a browser cannot pass skips it, with the reason. |
| Not tested: browsers | Shipping Safari on macOS and iOS (Playwright's WebKit is not Safari), mobile browsers, and Windows' contrast themes on a real system.                                                                       | None                                                        |
| Not tested: AT       | Screen readers. No pass with VoiceOver, NVDA, JAWS or TalkBack is recorded.                                                                                                                                 | None                                                        |

With JavaScript off, the [Combobox](combobox.md) tests check that the visible label and chips
match the submitted selection, even after typing. [Autocomplete](autocomplete.md) submits the
typed text. [OTP Field](otp-field.md) exposes one labelled input over the visual slots. The tests
check focus, masking, native validation and submission, and the hint for SMS autofill. They
don't test delivery of an SMS on a phone.

### Virtual collections

[Virtual List](virtual-list.md), [Virtual Grid](virtual-grid.md) and [Virtual Table](virtual-table.md)
reserve the estimated scroll range and render the first window by default. Without JavaScript,
only that window is available to keyboard and screen-reader users. Provide a link to a full or
paginated view when every item must be reachable. Virtual pickers keep focus on the input
while the script moves the highlight.

The [file picker](file-upload.md) keeps a labelled native control and a filename row.
An [avatar](avatar.md) without a source shows its fallback, with one accessible name.
[Scroll Area](scroll-area.md) keeps reading order when it opens on the last line.
An initially open [dialog](dialog.md) waits for hydration so it opens as a modal.

## Known gaps

Open on 2026-12-31, found by reviews that the automated checks missed:

- [Splitter](splitter.md#resize-without-dragging): a panel takes an arbitrary size only by dragging or
  with the arrow keys; a tap only collapses or restores it. WCAG 2.5.7 asks for a single-pointer
  alternative to dragging. The app provides it, for example buttons or a size menu that set
  `sizes`.
- [Marquee](marquee.md#keyboard-and-focus): a link in a copy of the loop looks like a link but
  takes no click, since the copies are inert. With `pauseOnInteraction={false}`, a focused link
  keeps moving and can leave the strip. With `pauseOnClick={false}` and no `Marquee.Toggle`,
  nothing stops the motion for good.

## Test your app

[Testing](testing.md) shows how to use `expectAccessible` from `@lumiose/ui/testing`
to run the same axe rules on a page or a single component in Playwright.

## Related

- [Theming](theming.md#contrast): the default theme's contrast ratios.
- [UI components](README.md#approach): the native-first approach behind the semantics.
