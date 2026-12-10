import ArrowForwardRounded from "~icons/material-symbols/arrow-forward-rounded";
import { Card } from "@nyanpasu/ui";
import { cn } from "@nyanpasu/utils";

export interface DocLinkCardProps {
  href: string;
  /** Title; may contain inline HTML from MDX. */
  title: string;
  description?: string;
  eyebrow?: string;
  rel?: string;
  /** Right-aligned card used for "next" pagination. */
  end?: boolean;
  /** Show the trailing arrow (LinkCard). */
  arrow?: boolean;
  className?: string;
}

/** Link surface built on the `@nyanpasu/ui` Card, shared by LinkCard and pagination. */
export default function DocLinkCard({
  href,
  title,
  description,
  eyebrow,
  rel,
  end,
  arrow,
  className,
}: DocLinkCardProps) {
  return (
    <Card
      asChild
      className={cn(
        "hover:shadow-on-surface/8 flex items-center gap-4 p-5 no-underline transition-shadow hover:shadow-[inset_0_0_0_100px]",
        "focus-visible:outline-primary focus-visible:outline-2 focus-visible:-outline-offset-2",
        end && "text-right",
        className,
      )}
    >
      <a href={href} rel={rel}>
        <span className={cn("flex min-w-0 flex-1 flex-col gap-1", end && "items-end")}>
          {eyebrow && (
            <span className="text-on-surface-variant text-xs font-medium">{eyebrow}</span>
          )}
          <span
            className="text-on-surface text-sm leading-snug font-semibold"
            dangerouslySetInnerHTML={{ __html: title }}
          />
          {description && (
            <span
              className="text-on-surface-variant text-sm leading-6"
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
        </span>
        {arrow && (
          <ArrowForwardRounded
            className="text-on-surface-variant size-5 shrink-0 rtl:-scale-x-100"
            aria-hidden
          />
        )}
      </a>
    </Card>
  );
}
