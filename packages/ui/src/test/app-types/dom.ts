// A script using just the DOM. No component imports or JSX.
import type {
  ComboboxElement,
  FileUploadElement,
  MenuElement,
  MenuElementEventMap,
  NavigationMenuElement,
  TabsElement,
  ToastViewportElement,
} from "@lumiose/ui/elements";

const tabs = document.querySelector<TabsElement>("lu-tabs")!;
tabs.value = "billing";
tabs.addEventListener("valuechange", function (event) {
  const value: string | null = this.value;
  tabs.value = value;
  // @ts-expect-error Tabs reports a plain Event. The value lives on the element.
  void event.detail;
});
// @ts-expect-error Tabs takes a string or null
tabs.value = 42;

const navigation = document.querySelector<NavigationMenuElement>("lu-navigation-menu")!;
navigation.addEventListener("valuechange", (event) => {
  navigation.value = event.detail.value;
  // @ts-expect-error Closing the menu reports null
  event.detail.value.toUpperCase();
});

const menu = document.querySelector<MenuElement>("lu-menu")!;
const onCheck = (event: MenuElementEventMap["checkedchange"]) => {
  menu.open = event.detail.checked;
};
menu.addEventListener("checkedchange", onCheck, { once: true });
menu.removeEventListener("checkedchange", onCheck);
menu.addEventListener("keydown", (event) => event.key);
menu.addEventListener("app-event", { handleEvent: (event) => event.type });

const combo = document.querySelector<ComboboxElement>("lu-combobox")!;
combo.addEventListener("openchange", (event) => {
  if (!event.detail.open) combo.reportValidity();
  // @ts-expect-error The detail belongs to Combobox, not Menu's checkbox items
  void event.detail.checked;
});

const upload = document.querySelector<FileUploadElement>("lu-file-upload")!;
upload.addEventListener("filereject", (event) => {
  for (const { file, errors } of event.detail.rejections) {
    if (errors.includes("file-too-large")) file.size.toFixed();
    // @ts-expect-error A rejection code is a string literal
    errors.includes("other");
  }
});

const viewport = document.querySelector<ToastViewportElement>("lu-toast-viewport")!;
for (const toast of viewport.toasts) viewport.close(toast);
