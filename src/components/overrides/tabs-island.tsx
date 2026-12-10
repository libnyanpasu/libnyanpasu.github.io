import { AnimatedTabs, AnimatedTabsItem } from "@nyanpasu/ui";
import { useCallback, useEffect, useRef, useState } from "react";

export interface TabsBarProps {
  labels: string[];
  instanceIndex: number;
  syncKey?: string;
}

function panelsFor(root: HTMLElement | null): HTMLElement[] {
  const scope = root?.closest<HTMLElement>('[data-slot="nyanpasu-tabs"]');
  return scope ? Array.from(scope.querySelectorAll<HTMLElement>('[role="tabpanel"]')) : [];
}

export default function TabsBar({ labels, instanceIndex, syncKey }: TabsBarProps) {
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);

  const select = useCallback(
    (index: number) => {
      setActive(index);

      for (const [panelIndex, panel] of panelsFor(rootRef.current).entries()) {
        panel.hidden = panelIndex !== index;
      }

      if (syncKey) {
        const label = labels[index];
        if (label) {
          localStorage.setItem(`starlight-synced-tabs__${syncKey}`, label);
        }
      }
    },
    [labels, syncKey],
  );

  useEffect(() => {
    if (!syncKey) return;
    const stored = localStorage.getItem(`starlight-synced-tabs__${syncKey}`);
    if (!stored) return;

    const index = labels.indexOf(stored);
    if (index > 0) select(index);
  }, [labels, select, syncKey]);

  return (
    <div ref={rootRef} data-slot="nyanpasu-tabs-bar">
      <AnimatedTabs
        activeTab={String(active)}
        onChange={(value) => select(Number(value))}
        variant="pill"
        size="md"
        className="w-full flex-wrap gap-y-1 bg-transparent!"
      >
        {labels.map((label, index) => (
          <AnimatedTabsItem
            key={label}
            id={`tab-${instanceIndex}-${index}`}
            value={String(index)}
            className="min-w-max flex-none"
          >
            {label}
          </AnimatedTabsItem>
        ))}
      </AnimatedTabs>
    </div>
  );
}
