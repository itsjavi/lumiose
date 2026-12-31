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

## Known gaps

Open on 2026-12-31, found by reviews that the automated checks missed:

- [Splitter](splitter.md#keyboard-and-focus): a panel takes an arbitrary size only by dragging or
  with the arrow keys; a tap only collapses or restores it. WCAG 2.5.7 asks for a single-pointer
  alternative to dragging. The app provides it, for example buttons or a size menu that set
  `sizes`.
- [Field](field.md): a caller's `id` on the control leaves `Field.Label` pointing at the generated
  id, so the control loses its name. Without JavaScript, a Description after the control is not
  linked to it ([Without JavaScript](field.md#without-javascript-and-the-fields-script)).
- [Tabs](tabs.md): a required control in a hidden panel stops the form from submitting, with its
  error out of sight and focus left on the submit button.
- [Toolbar](toolbar.md#keyboard-and-focus): an input whose caret the script cannot read, such as
  `type="email"`, keeps the arrow keys, so they no longer move to the other items. A toolbar shown
  later, inside a panel, can have two tab stops. A disabled `Toolbar.Input` checkbox still toggles.
- [Marquee](marquee.md): pausing on focus can leave the focused link outside the visible strip,
  and a strip without `Marquee.Toggle` has no lasting way to stop the motion.
- [Editable](editable.md): the focusable preview has no role, its label points at the hidden
  input, and nothing says it can be edited.
- [Inline Autocomplete](inline-autocomplete.md): the multiline variant puts `role="combobox"` on a
  `<textarea>`, which ARIA in HTML does not allow.
- [Command](command.md): in the grid layout the input announces a listbox popup. Without
  JavaScript, a disabled link item still navigates.
- [Steps](steps.md#without-javascript): without JavaScript, a progress-only Steps has no current-step
  marker or completed text. When Next becomes disabled on the last step, focus falls back to the
  page.
- [Slider](slider.md): with thumbs that cannot cross, each thumb reports the whole range instead of
  the range it can reach.

## Related

- [Theming](theming.md#contrast): the default theme's contrast ratios.
- [UI components](README.md#approach): the native-first approach behind the semantics.
