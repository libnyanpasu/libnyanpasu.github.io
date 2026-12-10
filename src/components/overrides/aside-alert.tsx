import ErrorRounded from "~icons/material-symbols/error-rounded";
import InfoRounded from "~icons/material-symbols/info-rounded";
import LightbulbRounded from "~icons/material-symbols/lightbulb-rounded";
import WarningRounded from "~icons/material-symbols/warning-rounded";
import { Alert, AlertContent, AlertDescription, AlertTitle, type AlertTone } from "@nyanpasu/ui";
import type { ComponentType } from "react";

export type AsideType = "note" | "tip" | "caution" | "danger";

const ASIDE_TONES = {
  note: { tone: "info", Icon: InfoRounded },
  tip: { tone: "success", Icon: LightbulbRounded },
  caution: { tone: "warning", Icon: WarningRounded },
  danger: { tone: "error", Icon: ErrorRounded },
} satisfies Record<AsideType, { tone: AlertTone; Icon: ComponentType }>;

export interface AsideProps {
  type: AsideType;
  title: string;
  /** Pre-rendered Markdown content from the MDX slot. */
  html: string;
}

/** Starlight `<Aside>` rendered with the `@nyanpasu/ui` tonal `Alert`. */
export default function Aside({ type, title, html }: AsideProps) {
  const { tone, Icon } = ASIDE_TONES[type];

  return (
    <Alert
      tone={tone}
      role="note"
      aria-label={title}
      icon={<Icon />}
      className="doc-aside rounded-large my-4 gap-3 px-5 py-4"
    >
      <AlertContent className="gap-1.5">
        <AlertTitle className="text-base font-semibold">{title}</AlertTitle>
        <AlertDescription
          className="doc-aside-content text-[0.9375rem] leading-7 opacity-100!"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </AlertContent>
    </Alert>
  );
}
