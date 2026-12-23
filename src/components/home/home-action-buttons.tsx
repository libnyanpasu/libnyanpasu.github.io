import ArrowDownwardRounded from "~icons/material-symbols/arrow-downward-rounded";
import ArrowForwardRounded from "~icons/material-symbols/arrow-forward-rounded";
import ArrowOutwardRounded from "~icons/material-symbols/arrow-outward-rounded";
import DownloadRounded from "~icons/material-symbols/download-rounded";
import { Button } from "@nyanpasu/ui";

export function HomeHeroActions({
  downloadHref,
  docsHref,
  downloadLabel,
  docsLabel,
}: {
  downloadHref: string;
  docsHref: string;
  downloadLabel: string;
  docsLabel: string;
}) {
  return (
    <div className="hero-actions">
      <Button asChild variant="flat" size="md" className="hero-action text-on-primary!">
        <a href={downloadHref} className="no-underline">
          {downloadLabel}
          <ArrowDownwardRounded className="size-4" aria-hidden />
        </a>
      </Button>
      <Button asChild variant="stroked" size="md" className="hero-action text-primary!">
        <a href={docsHref} className="no-underline">
          {docsLabel}
          <ArrowOutwardRounded className="size-4" aria-hidden />
        </a>
      </Button>
    </div>
  );
}

export function PlatformActions({
  downloadHref,
  guideHref,
  downloadLabel,
  guideLabel,
}: {
  downloadHref: string;
  guideHref: string;
  downloadLabel: string;
  guideLabel: string;
}) {
  return (
    <div className="platform-actions">
      <Button asChild variant="tonal" size="sm" className="platform-action">
        <a href={downloadHref} className="no-underline">
          {downloadLabel}
          <span className="platform-chip" aria-hidden>
            <DownloadRounded className="size-5" />
          </span>
        </a>
      </Button>
      <Button asChild variant="basic" size="sm" className="platform-guide">
        <a href={guideHref} className="no-underline">
          {guideLabel}
          <span className="platform-chip" aria-hidden>
            <ArrowForwardRounded className="size-5" />
          </span>
        </a>
      </Button>
    </div>
  );
}
