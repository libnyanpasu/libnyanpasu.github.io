import { Card, ScrollArea } from "@nyanpasu/ui";
import type { ReactNode } from "react";

/** Right-hand table of contents card; long outlines scroll inside a ScrollArea. */
export default function TocScroll({ children }: { children?: ReactNode }) {
  return (
    <Card
      data-slot="m3e-toc-card"
      className="flex max-h-[calc(100vh-var(--sl-nav-height)-2rem)] flex-col"
    >
      <ScrollArea className="min-h-0 flex-1">
        <div className="p-4">{children}</div>
      </ScrollArea>
    </Card>
  );
}
