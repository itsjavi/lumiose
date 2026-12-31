import { PreviewCard as Base, type PreviewCardPopupProps } from "@lumiose/ui/preview-card";

function Popup({ class: className, ...rest }: PreviewCardPopupProps) {
  return <Base.Popup {...rest} class={["lu-preview-card", className]} />;
}

export const PreviewCard = { ...Base, Popup };
