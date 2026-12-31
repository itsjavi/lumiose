// @lumiose/ui/elements: the JSX types of the package's custom elements (`<lu-menu>`, `<lu-tabs>`…),
// for driving them directly, for example from another framework's markup or a test (decision-94,
// TASK-664). Opt-in and types only: `import type {} from "@lumiose/ui/elements"`, or
// `"types": ["@lumiose/ui/elements"]` in tsconfig. Importing `@lumiose/ui` adds no `lu-*` tag to
// JSX: the components render these elements, so apps never write them, and the package's own
// sources type-check against the custom-element signature of `JSX.IntrinsicElements` there. The
// package's tsconfig includes this file, so its own type check uses the precise types below.
import type { LuAccordion } from "./accordion/accordion.script.ts";
import type { AngleSliderElement } from "./angle-slider/angle-slider.script.ts";
import type { AvatarElement } from "./avatar/avatar.script.ts";
import type { ClipboardElement } from "./clipboard/clipboard.script.ts";
import type { ColorFieldElement } from "./color-field/color-field.script.ts";
import type { ComboboxElement, ComboboxFilter } from "./combobox/combobox.script.ts";
import type { CommandElement, CommandFilterMode } from "./command/command.script.ts";
import type { ContextMenuElement } from "./context-menu/context-menu.script.ts";
import type { DateFieldElement } from "./date-field/date-field.script.ts";
import type {
  EditableActivationMode,
  EditableElement,
  EditableSubmitMode,
} from "./editable/editable.script.ts";
import type { ValidationMode } from "./field/context.ts";
import type { FileUploadElement } from "./file-upload/file-upload.script.ts";
import type {
  InlineAutocompleteElement,
  InlineAutocompleteFilter,
} from "./inline-autocomplete/inline-autocomplete.script.ts";
import type { MarqueeElement, MarqueeSide } from "./marquee/marquee.script.ts";
import type { MenuElement } from "./menu/menu.script.ts";
import type { MenubarElement } from "./menubar/menubar.script.ts";
import type { NavigationMenuElement } from "./navigation-menu/navigation-menu.script.ts";
import type { NumberFieldElement } from "./number-field/number-field.script.ts";
import type { OTPFieldElement } from "./otp-field/otp-field.script.ts";
import type { OTPFieldValidationType } from "./otp-field/otp-field.tsx";
import type { PasswordFieldElement } from "./password-field/password-field.script.ts";
import type { ScrollAreaElement } from "./scroll-area/scroll-area.script.ts";
import type { SliderElement } from "./slider/slider.script.ts";
import type { SplitterElement } from "./splitter/splitter.script.ts";
import type { StepsElement, StepsOrientation } from "./steps/steps.script.ts";
import type { LuTabs } from "./tabs/tabs.script.ts";
import type { LuToastViewport } from "./toast/toast.script.ts";
import type { ToggleGroupElement } from "./toggle-group/toggle-group.script.ts";
import type { ToolbarElement } from "./toolbar/toolbar.script.ts";
import type { Signal } from "lumiose";

declare module "lumiose/jsx-runtime" {
  namespace JSX {
    interface IntrinsicElements {
      /** Accordion.Root's element. */
      "lu-accordion": JSX.HTMLProps<LuAccordion>;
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
      "lu-avatar": JSX.HTMLProps<AvatarElement>;
      /**
       * Clipboard's element, rendered by `Clipboard.Root`. Properties `value`, `target`, `timeout`,
       * event `statuschange` (`detail: { copied, failed }`), and state attributes `data-copied`
       * and `data-failed`.
       */
      "lu-clipboard": JSX.HTMLProps<ClipboardElement> & {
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
      "lu-combobox": JSX.HTMLProps<ComboboxElement> & {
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
      "lu-command": JSX.HTMLProps<CommandElement> & {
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
      "lu-editable": JSX.HTMLProps<EditableElement> & {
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
      "lu-file-upload": JSX.HTMLProps<FileUploadElement> & {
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
      "lu-inline-autocomplete": JSX.HTMLProps<InlineAutocompleteElement> & {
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
      /**
       * Marquee's element, rendered by `Marquee.Root`. Properties `side`, `speed`, `spacing`,
       * `autoFill`, `reverse`, `paused`, `pauseOnInteraction`, `pauseOnClick`, `loopCount`; events
       * `pausedchange`,
       * `loopcomplete`; CSS custom properties `--lu-marquee-spacing`, `--lu-marquee-duration`,
       * `--lu-marquee-loops`; and state attributes `data-orientation`, `data-side`, `data-reverse`,
       * `data-paused`, `data-user-paused`, `data-reduced-motion`, `data-complete`.
       */
      "lu-marquee": JSX.HTMLProps<MarqueeElement> & {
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
      "lu-menu": JSX.HTMLProps<MenuElement> & { open?: boolean };
      /** Menubar's element: a `role="menubar"` that moves focus between its menus' triggers. */
      "lu-menubar": JSX.HTMLProps<MenubarElement>;
      /**
       * NavigationMenu.Root's element: it opens and closes its items' contents. Property `value`;
       * event `valuechange` (`detail.value`).
       */
      "lu-navigation-menu": JSX.HTMLProps<NavigationMenuElement> & {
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
      "lu-otp-field": JSX.HTMLProps<OTPFieldElement> & {
        length?: number;
        "validation-type"?: OTPFieldValidationType;
        mask?: boolean;
        "auto-submit"?: boolean;
      };
      /**
       * Password Field's element, rendered by `PasswordField.Root`. Property `visible` (boolean),
       * event `visiblechange`, and state attributes `data-visible`, `data-invalid`, `data-disabled`.
       */
      "lu-password-field": JSX.HTMLProps<PasswordFieldElement> & {
        visible?: boolean;
      };
      /**
       * Scroll Area's element. Attributes `overflow-edge-threshold`, `stick-to-bottom` and
       * `stick-threshold`; the overflow and `data-at-bottom` attributes, `atbottomchange` event,
       * `scrollToBottom()` method, and `--lu-scroll-area-corner-width` and `-height` from its
       * script.
       */
      "lu-scroll-area": JSX.HTMLProps<ScrollAreaElement> & {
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
      "lu-splitter": JSX.HTMLProps<SplitterElement> & {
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
      "lu-steps": JSX.HTMLProps<StepsElement> & {
        step?: number;
        count?: number;
        linear?: boolean;
        orientation?: StepsOrientation;
      };
      /** Tabs.Root's element: `value` is the selected tab's, `valuechange` reports a change. */
      "lu-tabs": JSX.HTMLProps<LuTabs> & {
        /** The selected tab's value, `null` when none is; setting it selects that tab. */
        value?: string | null;
        /** Sets `value` from the signal; the element's `valuechange` writes it back. */
        "bind:value"?: Signal<string | null>;
      };
      /** Toast.Viewport's element: the toasts' region, in the top layer. */
      "lu-toast-viewport": JSX.HTMLProps<LuToastViewport>;
      /**
       * ToggleGroup's element: property `value` (the pressed toggles' values) and `multiple`,
       * event `valuechange`.
       */
      "lu-toggle-group": JSX.HTMLProps<ToggleGroupElement> & { multiple?: boolean };
      /**
       * Toolbar's element: `role="toolbar"`, with `data-orientation` and `data-loop-focus`
       * (`"false"` stops focus at the ends).
       */
      "lu-toolbar": JSX.HTMLProps<ToolbarElement>;
    }
  }
}
