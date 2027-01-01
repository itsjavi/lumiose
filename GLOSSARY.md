# Lumiose

## UI themes

**Headless primitive** — A control that supplies structure, behaviour and accessibility while
leaving its appearance to the app.

**Themed component** — An editable component that the app owns. It gives a **headless primitive**
or native HTML a look that follows the app’s **theme**.

**Theme** — The visual choices shared by controls and content, including colour, typography,
shape and motion. One theme can have both a light and a dark **mode**.

**Mode** — The light or dark appearance of a **theme**. A system preference can choose between the
two.

**Theme token** — A named value for a visual purpose, such as the text colour of a primary
**UI action**. Its value can vary by **mode**.

**UI action** — Something a person can choose to do, such as deleting a project. A destructive
action warns about the consequences of that choice.

**Status message** — Feedback about what is happening or has happened, such as a failed deletion.
The message’s meaning is independent of how urgently it is announced.

**Interaction state** — How someone is interacting with a control, such as hovering, focusing or
pressing it. A primary **UI action** stays primary while its state changes.

**Prose** — Long-form content whose headings, paragraphs, lists and other elements read as a
single document.
