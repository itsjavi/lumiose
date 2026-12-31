// Unit tests for localized accessible label helpers in `packages/ui/src/locale/labels.ts`
// (TASK-642): verifies all 10 supported locales, BCP 47 primary subtag resolution, case/whitespace
// normalization, and English fallback for missing or unknown locales.
import { describe, expect, it } from "vitest";
import {
  DEFAULT_HIDE_PASSWORD_LABEL,
  DEFAULT_LOADING_LABEL,
  DEFAULT_SHOW_PASSWORD_LABEL,
  breadcrumbLabel,
  clipboardLabels,
  colorFieldLabels,
  dateFieldLabels,
  editableLabels,
  jumpToBottomLabel,
  loadingLabel,
  marqueeLabels,
  noFileLabel,
  notificationsLabel,
  numberFieldLabels,
  paginationLabel,
  passwordLabels,
  removeLabel,
  splitterLabels,
  stepsLabels,
  togglePanelLabel,
} from "./labels.ts";

const SUPPORTED_LOCALES = ["en", "es", "fr", "de", "it", "pt", "ja", "ko", "zh", "ar"] as const;
const NON_ENGLISH_LOCALES = SUPPORTED_LOCALES.filter((lang) => lang !== "en");

describe("locale label helpers", () => {
  it("keeps existing loading and password defaults and constants intact", () => {
    expect(DEFAULT_LOADING_LABEL).toBe("Loading");
    expect(DEFAULT_SHOW_PASSWORD_LABEL).toBe("Show password");
    expect(DEFAULT_HIDE_PASSWORD_LABEL).toBe("Hide password");
    expect(loadingLabel()).toBe("Loading");
    expect(passwordLabels()).toEqual({ show: "Show password", hide: "Hide password" });
  });

  it("returns exact English defaults when lang is omitted, empty, or unknown", () => {
    for (const fallback of [undefined, "", "   ", "xx", "tlh-Latn", "nl-NL", "constructor"]) {
      expect(breadcrumbLabel(fallback)).toBe("Breadcrumb");
      expect(paginationLabel(fallback)).toBe("Pagination");
      expect(notificationsLabel(fallback)).toBe("Notifications (F6)");
      expect(noFileLabel(fallback)).toBe("No file chosen");
      expect(removeLabel(fallback)).toBe("Remove");
      expect(numberFieldLabels(fallback)).toEqual({ increase: "Increase", decrease: "Decrease" });
      expect(jumpToBottomLabel(fallback)).toBe("Jump to bottom");
      expect(togglePanelLabel(fallback)).toBe("Toggle panel");
      expect(loadingLabel(fallback)).toBe("Loading");
      expect(passwordLabels(fallback)).toEqual({ show: "Show password", hide: "Hide password" });
      expect(clipboardLabels(fallback)).toEqual({
        copy: "Copy",
        copied: "Copied",
        failed: "Copy failed",
      });
      expect(colorFieldLabels(fallback)).toEqual({ choose: "Choose color" });
      expect(dateFieldLabels(fallback)).toEqual({
        date: "Choose date",
        datetime: "Choose date and time",
        time: "Choose time",
      });
      expect(editableLabels(fallback)).toEqual({
        edit: "Edit",
        save: "Save",
        cancel: "Cancel",
      });
      expect(marqueeLabels(fallback)).toEqual({ pause: "Pause", play: "Play" });
      expect(splitterLabels(fallback)).toEqual({ resize: "Resize", panel: "panel" });
      expect(stepsLabels(fallback)).toEqual({
        completed: "Completed",
        previous: "Previous",
        next: "Next",
      });
    }
  });

  it.each(SUPPORTED_LOCALES)(
    "provides non-empty translations for %s across every helper",
    (lang) => {
      const entries: Record<string, string>[] = [
        {
          loading: loadingLabel(lang),
          breadcrumb: breadcrumbLabel(lang),
          pagination: paginationLabel(lang),
          notifications: notificationsLabel(lang),
          noFile: noFileLabel(lang),
          remove: removeLabel(lang),
          jump: jumpToBottomLabel(lang),
          toggle: togglePanelLabel(lang),
        },
        numberFieldLabels(lang),
        passwordLabels(lang),
        clipboardLabels(lang),
        colorFieldLabels(lang),
        dateFieldLabels(lang),
        editableLabels(lang),
        marqueeLabels(lang),
        { resize: splitterLabels(lang).resize, panel: splitterLabels(lang).panel },
        stepsLabels(lang),
      ];

      for (const group of entries) {
        for (const [key, value] of Object.entries(group)) {
          expect(value.trim(), `${lang}.${key}`).not.toBe("");
        }
      }
    },
  );

  it.each(NON_ENGLISH_LOCALES)(
    "returns distinct localized strings (not English fallback) for %s",
    (lang) => {
      // French shares "Pagination" and "Notifications (F6)" with English.
      if (lang !== "fr") {
        expect(notificationsLabel(lang)).not.toBe(notificationsLabel("en"));
        expect(paginationLabel(lang)).not.toBe(paginationLabel("en"));
      }
      expect(breadcrumbLabel(lang)).not.toBe(breadcrumbLabel("en"));
      expect(noFileLabel(lang)).not.toBe(noFileLabel("en"));
      expect(removeLabel(lang)).not.toBe(removeLabel("en"));
      expect(jumpToBottomLabel(lang)).not.toBe(jumpToBottomLabel("en"));
      expect(togglePanelLabel(lang)).not.toBe(togglePanelLabel("en"));
      expect(numberFieldLabels(lang)).not.toEqual(numberFieldLabels("en"));
      expect(loadingLabel(lang)).not.toBe(loadingLabel("en"));
      expect(passwordLabels(lang)).not.toEqual(passwordLabels("en"));
      expect(clipboardLabels(lang)).not.toEqual(clipboardLabels("en"));
      expect(colorFieldLabels(lang)).not.toEqual(colorFieldLabels("en"));
      expect(dateFieldLabels(lang)).not.toEqual(dateFieldLabels("en"));
      expect(editableLabels(lang)).not.toEqual(editableLabels("en"));
      expect(marqueeLabels(lang)).not.toEqual(marqueeLabels("en"));
      expect(splitterLabels(lang)).not.toEqual(splitterLabels("en"));
      expect(stepsLabels(lang)).not.toEqual(stepsLabels("en"));
    },
  );

  it("resolves BCP 47 region/script subtags, underscores, uppercase, and surrounding whitespace", () => {
    const cases: [input: string, base: string][] = [
      ["es-ES", "es"],
      ["es-419", "es"],
      ["zh-Hans-CN", "zh"],
      ["zh_TW", "zh"],
      ["  FR-ca  ", "fr"],
      ["DE-AT", "de"],
      ["  pt_BR ", "pt"],
      ["JA-jp", "ja"],
      ["ko-KR", "ko"],
      ["it-IT", "it"],
      ["ar-EG", "ar"],
      ["  EN-gb ", "en"],
    ];

    for (const [input, base] of cases) {
      expect(loadingLabel(input), `loadingLabel(${input})`).toBe(loadingLabel(base));
      expect(passwordLabels(input), `passwordLabels(${input})`).toEqual(passwordLabels(base));
      expect(clipboardLabels(input), `clipboardLabels(${input})`).toEqual(clipboardLabels(base));
      expect(colorFieldLabels(input), `colorFieldLabels(${input})`).toEqual(colorFieldLabels(base));
      expect(dateFieldLabels(input), `dateFieldLabels(${input})`).toEqual(dateFieldLabels(base));
      expect(editableLabels(input), `editableLabels(${input})`).toEqual(editableLabels(base));
      expect(marqueeLabels(input), `marqueeLabels(${input})`).toEqual(marqueeLabels(base));
      expect(splitterLabels(input)).toEqual(splitterLabels(base));
      expect(stepsLabels(input), `stepsLabels(${input})`).toEqual(stepsLabels(base));
    }
  });
});
