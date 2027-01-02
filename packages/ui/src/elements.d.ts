// @lumiose/ui/elements: the DOM and JSX types of the package's custom elements,
// for driving them directly, for example from another framework's markup or a test (decision-94,
// TASK-664). Opt-in and types only: `import type {} from "@lumiose/ui/elements"`, or
// `"types": ["@lumiose/ui/elements"]` in tsconfig. Importing `@lumiose/ui` adds no `lu-*` tag to
// JSX: the components render these elements, so apps never write them, and the package's own
// sources type-check against the custom-element signature of `JSX.IntrinsicElements` there. The
// package's tsconfig includes this file, so its own type check uses the precise types below.
import type { AccordionElement } from "./accordion/accordion.script.ts";
import type { AngleSliderElement } from "./angle-slider/angle-slider.script.ts";
import type {
  AvatarElement as Avatar,
  AvatarLoadingStatusChangeDetail,
} from "./avatar/avatar.script.ts";
import type {
  ClipboardElement as Clipboard,
  ClipboardStatusChangeDetail,
} from "./clipboard/clipboard.script.ts";
import type { ColorFieldElement } from "./color-field/color-field.script.ts";
import type {
  ComboboxElement as Combobox,
  ComboboxOpenChangeDetail,
  ComboboxFilter,
} from "./combobox/combobox.script.ts";
import type {
  CommandElement as Command,
  CommandSelectDetail,
  CommandOpenChangeDetail,
  CommandFilterMode,
} from "./command/command.script.ts";
import type { ContextMenuElement } from "./context-menu/context-menu.script.ts";
import type { DateFieldElement } from "./date-field/date-field.script.ts";
import type {
  EditableActivationMode,
  EditableElement as Editable,
  EditableEditingChangeDetail,
  EditableValueEventDetail,
  EditableSubmitMode,
} from "./editable/editable.script.ts";
import type { FieldElement as Field } from "./field/field.script.ts";
import type { ValidationMode } from "./field/context.ts";
import type {
  FileUploadElement as FileUpload,
  FileUploadFilesDetail,
  FileUploadRejectDetail,
} from "./file-upload/file-upload.script.ts";
import type {
  InlineAutocompleteElement as InlineAutocomplete,
  InlineAutocompleteOpenChangeDetail,
  InlineAutocompleteTriggerChangeDetail,
  InlineAutocompleteQueryChangeDetail,
  InlineAutocompleteItemSelectDetail,
  InlineAutocompleteFilter,
} from "./inline-autocomplete/inline-autocomplete.script.ts";
import type { ListboxElement } from "./listbox/listbox.script.ts";
import type { InputGroupElement } from "./input-group/input-group.script.ts";
import type {
  MarqueeElement as Marquee,
  MarqueePausedChangeDetail,
  MarqueeSide,
} from "./marquee/marquee.script.ts";
import type {
  MenuElement as Menu,
  MenuOpenChangeDetail,
  MenuCheckedChangeDetail,
} from "./menu/menu.script.ts";
import type { MenubarElement } from "./menubar/menubar.script.ts";
import type {
  NavigationMenuElement as NavigationMenu,
  NavigationMenuValueChangeDetail,
} from "./navigation-menu/navigation-menu.script.ts";
import type { NumberFieldElement } from "./number-field/number-field.script.ts";
import type {
  OTPFieldElement as OTPField,
  OTPFieldValidationType,
  OTPFieldValueDetail,
} from "./otp-field/otp-field.script.ts";
import type { PasswordFieldElement as PasswordField } from "./password-field/password-field.script.ts";
import type {
  ScrollAreaElement as ScrollArea,
  ScrollAreaAtBottomChangeDetail,
} from "./scroll-area/scroll-area.script.ts";
import type { SliderElement } from "./slider/slider.script.ts";
import type { SplitterElement as Splitter } from "./splitter/splitter.script.ts";
import type {
  StepsElement as Steps,
  StepsChangeDetail,
  StepsOrientation,
} from "./steps/steps.script.ts";
import type { TabsElement as Tabs } from "./tabs/tabs.script.ts";
import type { ToastViewportElement } from "./toast/toast.script.ts";
import type {
  ToggleGroupElement as ToggleGroup,
  ToggleChangeDetail,
} from "./toggle-group/toggle-group.script.ts";
import type { ToolbarElement } from "./toolbar/toolbar.script.ts";
import type { Signal } from "lumiose";

// Put the typed overloads first. The class still supplies the DOM's string and listener-object
// overloads, and keeps its own properties and methods, including different getter and setter types.
interface ElementListeners<Events> {
  addEventListener<K extends keyof Events>(
    type: K,
    listener: (this: this, event: Events[K]) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener<K extends keyof Events>(
    type: K,
    listener: (this: this, event: Events[K]) => void,
    options?: boolean | EventListenerOptions,
  ): void;
}

export type { AccordionElement };
export type AccordionElementEventMap = HTMLElementEventMap;

export type { AngleSliderElement };
export type AngleSliderElementEventMap = HTMLElementEventMap;

export type AvatarElement = ElementListeners<AvatarElementEventMap> & Avatar;
export interface AvatarElementEventMap extends HTMLElementEventMap {
  loadingstatuschange: CustomEvent<AvatarLoadingStatusChangeDetail>;
}

export type ClipboardElement = ElementListeners<ClipboardElementEventMap> & Clipboard;
export interface ClipboardElementEventMap extends HTMLElementEventMap {
  statuschange: CustomEvent<ClipboardStatusChangeDetail>;
}

export type { ColorFieldElement };
export type ColorFieldElementEventMap = HTMLElementEventMap;

export type ComboboxElement = ElementListeners<ComboboxElementEventMap> & Combobox;
export interface ComboboxElementEventMap extends HTMLElementEventMap {
  openchange: CustomEvent<ComboboxOpenChangeDetail>;
}

export type CommandElement = ElementListeners<CommandElementEventMap> & Command;
export interface CommandElementEventMap extends HTMLElementEventMap {
  itemselect: CustomEvent<CommandSelectDetail>;
  openchange: CustomEvent<CommandOpenChangeDetail>;
}

export type { ContextMenuElement };
export type ContextMenuElementEventMap = HTMLElementEventMap;

export type { DateFieldElement };
export type DateFieldElementEventMap = HTMLElementEventMap;

export type EditableElement = ElementListeners<EditableElementEventMap> & Editable;
export interface EditableElementEventMap extends HTMLElementEventMap {
  editingchange: CustomEvent<EditableEditingChangeDetail>;
  valuecommitted: CustomEvent<EditableValueEventDetail>;
  valuerevert: CustomEvent<EditableValueEventDetail>;
}

export type FieldElement = ElementListeners<FieldElementEventMap> & Field;
export interface FieldElementEventMap extends HTMLElementEventMap {
  validitychange: CustomEvent<{ errors: string[] }>;
}

export type FileUploadElement = ElementListeners<FileUploadElementEventMap> & FileUpload;
export interface FileUploadElementEventMap extends HTMLElementEventMap {
  fileschange: CustomEvent<FileUploadFilesDetail>;
  fileaccept: CustomEvent<FileUploadFilesDetail>;
  filereject: CustomEvent<FileUploadRejectDetail>;
}

export type InlineAutocompleteElement = ElementListeners<InlineAutocompleteElementEventMap> &
  InlineAutocomplete;
export interface InlineAutocompleteElementEventMap extends HTMLElementEventMap {
  openchange: CustomEvent<InlineAutocompleteOpenChangeDetail>;
  triggerchange: CustomEvent<InlineAutocompleteTriggerChangeDetail>;
  querychange: CustomEvent<InlineAutocompleteQueryChangeDetail>;
  itemselect: CustomEvent<InlineAutocompleteItemSelectDetail>;
}

export type { ListboxElement };
export type ListboxElementEventMap = HTMLElementEventMap;

export type { InputGroupElement };
export type InputGroupElementEventMap = HTMLElementEventMap;

export type MarqueeElement = ElementListeners<MarqueeElementEventMap> & Marquee;
export interface MarqueeElementEventMap extends HTMLElementEventMap {
  pausedchange: CustomEvent<MarqueePausedChangeDetail>;
  loopcomplete: CustomEvent<null>;
}

export type MenuElement = ElementListeners<MenuElementEventMap> & Menu;
export interface MenuElementEventMap extends HTMLElementEventMap {
  openchange: CustomEvent<MenuOpenChangeDetail>;
  checkedchange: CustomEvent<MenuCheckedChangeDetail>;
}

export type { MenubarElement };
export type MenubarElementEventMap = HTMLElementEventMap;

export type NavigationMenuElement = ElementListeners<NavigationMenuElementEventMap> &
  NavigationMenu;
export interface NavigationMenuElementEventMap extends HTMLElementEventMap {
  valuechange: CustomEvent<NavigationMenuValueChangeDetail>;
}

export type { NumberFieldElement };
export type NumberFieldElementEventMap = HTMLElementEventMap;

export type OTPFieldElement = ElementListeners<OTPFieldElementEventMap> & OTPField;
export interface OTPFieldElementEventMap extends HTMLElementEventMap {
  valuecomplete: CustomEvent<OTPFieldValueDetail>;
  valueinvalid: CustomEvent<OTPFieldValueDetail>;
}

export type PasswordFieldElement = ElementListeners<PasswordFieldElementEventMap> & PasswordField;
export interface PasswordFieldElementEventMap extends HTMLElementEventMap {
  visiblechange: CustomEvent<{ visible: boolean }>;
}

export type ScrollAreaElement = ElementListeners<ScrollAreaElementEventMap> & ScrollArea;
export interface ScrollAreaElementEventMap extends HTMLElementEventMap {
  atbottomchange: CustomEvent<ScrollAreaAtBottomChangeDetail>;
}

export type { SliderElement };
export type SliderElementEventMap = HTMLElementEventMap;

export type SplitterElement = ElementListeners<SplitterElementEventMap> & Splitter;
export interface SplitterElementEventMap extends HTMLElementEventMap {
  sizeschange: Event;
  collapsedchange: Event;
}

export type StepsElement = ElementListeners<StepsElementEventMap> & Steps;
export interface StepsElementEventMap extends HTMLElementEventMap {
  stepchange: CustomEvent<StepsChangeDetail>;
  stepcomplete: CustomEvent<StepsChangeDetail>;
}

export type TabsElement = ElementListeners<TabsElementEventMap> & Tabs;
export interface TabsElementEventMap extends HTMLElementEventMap {
  valuechange: Event;
}

export type { ToastViewportElement };
export type ToastViewportElementEventMap = HTMLElementEventMap;

export type ToggleGroupElement = ElementListeners<ToggleGroupElementEventMap> & ToggleGroup;
export interface ToggleGroupElementEventMap extends HTMLElementEventMap {
  valuechange: Event;
  pressedchange: CustomEvent<ToggleChangeDetail>;
}

export type { ToolbarElement };
export type ToolbarElementEventMap = HTMLElementEventMap;

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /** Accordion.Root's element. */
      "lu-accordion": JSX.HTMLProps<AccordionElement>;
      /**
       * AngleSlider's element, rendered by `AngleSlider.Root`. Attributes `step`, `large-step`,
       * `format` (`Intl.NumberFormat` options as JSON), `locale`, and `data-value`; property
       * `value`; CSS custom property `--lu-angle`; state attributes `data-disabled`,
       * `data-readonly`, `data-invalid`, and `data-dragging`.
       */
      "lu-angle-slider": JSX.HTMLProps<AngleSliderElement> & {
        step?: number;
        "large-step"?: number;
        format?: string;
        locale?: string;
      };
      /** Avatar.Root's element: it follows its image's loading status. */
      "lu-avatar": JSX.HTMLProps<Avatar>;
      /**
       * Clipboard's element, rendered by `Clipboard.Root`. Properties `value`, `target`, `timeout`,
       * event `statuschange` (`detail: { copied, failed }`), and state attributes `data-copied`
       * and `data-failed`.
       */
      "lu-clipboard": JSX.HTMLProps<Clipboard> & {
        value?: string;
        target?: string;
        timeout?: number;
      };
      /**
       * Color Field's element, rendered by `ColorField.Root`. Property `value`, CSS custom
       * property `--lu-color`, and state attributes `data-disabled`, `data-invalid`, and
       * `data-alpha`.
       */
      "lu-color-field": JSX.HTMLProps<ColorFieldElement>;
      /**
       * Combobox's element, rendered by `Combobox.Root` and `Autocomplete.Root`: a form control
       * with no box. Properties `value` (an array with `multiple`), `open`, `name`, `required`,
       * `disabled`, `multiple`; attributes `filter`, and for an Autocomplete `free` (the input's
       * text is the value), `inline` (the arrows complete the text) and `open-on-input-click`;
       * events `change` and `openchange` (`detail.open`).
       */
      "lu-combobox": JSX.HTMLProps<Combobox> & {
        name?: string;
        required?: boolean;
        disabled?: boolean;
        multiple?: boolean;
        filter?: ComboboxFilter;
        free?: boolean;
        inline?: boolean;
        "open-on-input-click"?: boolean;
        "auto-highlight"?: boolean;
        "keep-highlight"?: boolean;
        "submit-on-item-click"?: boolean;
        limit?: number;
      };
      /**
       * Command's element, rendered by `Command.Root`. Properties `value`, `open`, `disabled`,
       * `loopFocus`, `filterFn`; events `input`, `openchange`, `itemselect`.
       */
      "lu-command": JSX.HTMLProps<Command> & {
        disabled?: boolean;
        filter?: CommandFilterMode;
      };
      /** ContextMenu.Root's element: it opens its menu on a right-click, long press or key. */
      "lu-context-menu": JSX.HTMLProps<ContextMenuElement>;
      /**
       * Date Field's element, rendered by `DateField.Root`. State attributes `data-type`,
       * `data-disabled`, `data-readonly`, and `data-invalid`.
       */
      "lu-date-field": JSX.HTMLProps<DateFieldElement>;
      /**
       * Editable's element, rendered by `Editable.Root`. Properties `value`, `editing`,
       * `activationMode`, `submitMode`, `selectOnFocus`, `autoResize`, `placeholder`; events
       * `editingchange`, `valuecommitted`, `valuerevert`; and state attributes `data-editing`,
       * `data-disabled`, `data-readonly`, `data-invalid`, `data-empty`.
       */
      "lu-editable": JSX.HTMLProps<Editable> & {
        editing?: boolean;
        "activation-mode"?: EditableActivationMode;
        "submit-mode"?: EditableSubmitMode;
        "select-on-focus"?: string;
        "auto-resize"?: string;
        placeholder?: string;
      };
      /**
       * Field's element, rendered by `Field.Root`. Attribute `validation-mode`: when the field
       * shows its errors (`onSubmit`, `onBlur`, `onChange`).
       */
      "lu-field": JSX.HTMLProps<HTMLElement> & { "validation-mode"?: ValidationMode };
      /**
       * FileUpload's element, rendered by `FileUpload.Root`. Attributes `accept`, `multiple`,
       * `max-file-size`, `max-files`, `disabled`; properties `files`, `disabled`; methods
       * `open()`, `clear()`, `removeFile()`; events `fileschange`, `fileaccept`, `filereject`.
       */
      "lu-file-upload": JSX.HTMLProps<FileUpload> & {
        accept?: string;
        multiple?: boolean;
        "max-file-size"?: number;
        "max-files"?: number;
        disabled?: boolean;
        "data-disabled"?: string;
        "data-invalid"?: string;
        "data-empty"?: string;
        "data-remove-label"?: string;
      };
      /**
       * InlineAutocomplete's element, rendered by `InlineAutocomplete.Root`. Attributes:
       * `data-triggers` (JSON array of trigger strings), `filter` (`"contains"`, `"startsWith"`,
       * `"none"`), `insert-space` (`"false"` to omit trailing space), `auto-highlight`,
       * `keep-highlight`, `limit`, `disabled`; events: `openchange`, `triggerchange`,
       * `querychange`, `itemselect` (cancelable).
       */
      "lu-inline-autocomplete": JSX.HTMLProps<InlineAutocomplete> & {
        "data-triggers"?: string;
        filter?: InlineAutocompleteFilter;
        "insert-space"?: string;
        "auto-highlight"?: string;
        "keep-highlight"?: boolean;
        limit?: number;
        disabled?: boolean;
      };
      /**
       * Input Group's element, rendered by `InputGroup.Root`. Carries `data-invalid` and
       * `data-disabled` when its Field or inner control is invalid or disabled.
       */
      "lu-input-group": JSX.HTMLProps<HTMLElement>;
      /** Listbox.Root submits one entry per selected value and emits input and change. */
      "lu-listbox": JSX.HTMLProps<ListboxElement> & {
        name?: string;
        multiple?: boolean;
        disabled?: boolean;
      };
      /**
       * Marquee's element, rendered by `Marquee.Root`. Properties `side`, `speed`, `spacing`,
       * `autoFill`, `reverse`, `paused`, `pauseOnInteraction`, `pauseOnClick`, `loopCount`; events
       * `pausedchange`,
       * `loopcomplete`; CSS custom properties `--lu-marquee-spacing`, `--lu-marquee-duration`,
       * `--lu-marquee-loops`; and state attributes `data-orientation`, `data-side`, `data-reverse`,
       * `data-paused`, `data-user-paused`, `data-reduced-motion`, `data-complete`.
       */
      "lu-marquee": JSX.HTMLProps<Marquee> & {
        side?: MarqueeSide;
        speed?: number;
        spacing?: string;
        "auto-fill"?: string;
        reverse?: string;
        paused?: boolean;
        "pause-on-interaction"?: string;
        "pause-on-click"?: string;
        "loop-count"?: string;
      };
      /**
       * Menu's element, rendered by `Menu.Root` and `Menu.SubmenuRoot`. Property `open`; event
       * `openchange` (`detail.open`); its checkbox and radio items fire `checkedchange`
       * (`detail.checked`).
       */
      "lu-menu": JSX.HTMLProps<Menu> & { open?: boolean };
      /** Menubar's element: a `role="menubar"` that moves focus between its menus' triggers. */
      "lu-menubar": JSX.HTMLProps<MenubarElement>;
      /**
       * NavigationMenu.Root's element: it opens and closes its items' contents. Property `value`;
       * event `valuechange` (`detail.value`).
       */
      "lu-navigation-menu": JSX.HTMLProps<NavigationMenu> & {
        "data-delay"?: number;
        "data-close-delay"?: number;
      };
      /**
       * Number Field's element. Attributes `min`, `max`, `step`, `large-step`, `small-step`,
       * `snap-on-step`, `format` (`Intl.NumberFormat` options as JSON), `locale`,
       * `allow-wheel-scrub`, `allow-out-of-range`, `data-icons`, `data-buttons`; property `value`.
       */
      "lu-number-field": JSX.HTMLProps<NumberFieldElement> & {
        min?: number;
        max?: number;
        step?: number;
        "large-step"?: number;
        "small-step"?: number;
        "snap-on-step"?: boolean;
        format?: string;
        locale?: string;
        "allow-wheel-scrub"?: boolean;
        "allow-out-of-range"?: boolean;
      };
      /**
       * OTP Field's element. Attributes `length`, `validation-type`, `mask`, `auto-submit`;
       * property `value`; events `valuecomplete` and `valueinvalid` (`detail.value`).
       */
      "lu-otp-field": JSX.HTMLProps<OTPField> & {
        length?: number;
        "validation-type"?: OTPFieldValidationType;
        mask?: boolean;
        "auto-submit"?: boolean;
      };
      /**
       * Password Field's element, rendered by `PasswordField.Root`. Property `visible` (boolean),
       * event `visiblechange`, and state attributes `data-visible`, `data-invalid`, `data-disabled`.
       */
      "lu-password-field": JSX.HTMLProps<PasswordField> & {
        visible?: boolean;
      };
      /**
       * Scroll Area's element. Attributes `overflow-edge-threshold`, `stick-to-bottom` and
       * `stick-threshold`; the overflow and `data-at-bottom` attributes, `atbottomchange` event,
       * `scrollToBottom()` method, and `--lu-scroll-area-corner-width` and `-height` from its
       * script.
       */
      "lu-scroll-area": JSX.HTMLProps<ScrollArea> & {
        "overflow-edge-threshold"?: number;
        "stick-to-bottom"?: boolean | "";
        "stick-threshold"?: number;
      };
      /**
       * Slider's element. Attributes `large-step`, `min-steps-between-values`,
       * `thumb-collision-behavior` (`push`, `swap`, `none`), `format` (`Intl.NumberFormat` options
       * as JSON) and `locale`; property `value`.
       */
      "lu-slider": JSX.HTMLProps<SliderElement> & {
        "large-step"?: number;
        "min-steps-between-values"?: number;
        "thumb-collision-behavior"?: "push" | "swap" | "none";
        format?: string;
        locale?: string;
      };
      /**
       * Splitter's element. Property `sizes` holds the panels' percentage sizes; `sizeschange`
       * reports user changes. Attributes `step`, `large-step`, `disabled` and `data-orientation`.
       */
      "lu-splitter": JSX.HTMLProps<Splitter> & {
        /** Current panel sizes as percentages (0–100). */
        sizes?: number[];
        /** Two-way signal binding for panel sizes. */
        "bind:sizes"?: Signal<number[]>;
        /** Percentage step for arrow keys. */
        step?: number;
        /** Percentage step for Shift+Arrow and PageUp/PageDown. */
        "large-step"?: number;
        /** Disables resizing on all handles. */
        disabled?: boolean;
      };
      /**
       * Steps' element, rendered by `Steps.Root`. Properties `step`, `count`, `linear`, and
       * `orientation`; events `stepchange` and `stepcomplete`; and state attributes
       * `data-orientation`, `data-linear`, and `data-complete`.
       */
      "lu-steps": JSX.HTMLProps<Steps> & {
        step?: number;
        count?: number;
        linear?: boolean;
        orientation?: StepsOrientation;
      };
      /** Tabs.Root's element: `value` is the selected tab's, `valuechange` reports a change. */
      "lu-tabs": JSX.HTMLProps<Tabs> & {
        /** The selected tab's value, `null` when none is; setting it selects that tab. */
        value?: string | null;
        /** Sets `value` from the signal; the element's `valuechange` writes it back. */
        "bind:value"?: Signal<string | null>;
      };
      /** Toast.Viewport's element: the toasts' region, in the top layer. */
      "lu-toast-viewport": JSX.HTMLProps<ToastViewportElement>;
      /**
       * ToggleGroup's element: property `value` (the pressed toggles' values) and `multiple`,
       * event `valuechange`.
       */
      "lu-toggle-group": JSX.HTMLProps<ToggleGroup> & { multiple?: boolean };
      /**
       * Toolbar's element: `role="toolbar"`, with `data-orientation` and `data-loop-focus`
       * (`"false"` stops focus at the ends).
       */
      "lu-toolbar": JSX.HTMLProps<ToolbarElement>;
    }
  }
}
