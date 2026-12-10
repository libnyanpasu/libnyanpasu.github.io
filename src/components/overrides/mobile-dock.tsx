import DownloadRounded from "~icons/material-symbols/download-rounded";
import ConversionPathRounded from "~icons/material-symbols/conversion-path-rounded";
import HomeRounded from "~icons/material-symbols/home-rounded";
import MenuBookRounded from "~icons/material-symbols/menu-book-rounded";
import MenuRounded from "~icons/material-symbols/menu-rounded";
import { AnimatedTabs, AnimatedTabsItem, glassSurfaceVariants } from "@nyanpasu/ui";
import { cn } from "@nyanpasu/utils";
import { useEffect, useState, type ComponentProps } from "react";

const SIDEBAR_ID = "starlight__sidebar";

type Section = "home" | "docs" | "transform" | "download";

function sectionOf(pathname: string): Section {
  const bare = pathname.replace(/^\/zh-cn(?=\/|$)/, "") || "/";
  if (bare === "/") return "home";
  if (bare.startsWith("/download")) return "download";
  if (bare.startsWith("/transform-examples/")) return "transform";
  return "docs";
}

const ITEM_CLASS =
  "text-on-secondary-container/80 hover:text-on-secondary-container data-[active=true]:text-on-primary-container [&_svg]:size-6";

function DockLink({
  active,
  label,
  href,
  children,
}: {
  active: boolean;
  label: string;
  href: string;
  children: ComponentProps<"span">["children"];
}) {
  return (
    <AnimatedTabsItem
      asChild
      isActive={active}
      className={ITEM_CLASS}
      data-active={String(active)}
      data-slot="animated-tabs-item"
    >
      <a href={href} aria-label={label} aria-current={active ? "page" : undefined}>
        {children}
      </a>
    </AnimatedTabsItem>
  );
}

/**
 * The desktop client's floating narrow-window navbar for the docs site: the four top-level
 * sections plus the sidebar menu. Below Starlight's 50rem breakpoint only.
 */
export default function MobileDock({ base, locale }: { base: string; locale: "en" | "zh-cn" }) {
  const isZh = locale === "zh-cn";
  const [section, setSection] = useState<Section | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const sync = () => setSection(sectionOf(window.location.pathname));
    sync();
    document.addEventListener("astro:page-load", sync);
    return () => document.removeEventListener("astro:page-load", sync);
  }, []);

  useEffect(() => {
    let bound: HTMLElement | null = null;
    const onToggle = (event: Event) => setMenuOpen((event as ToggleEvent).newState === "open");

    const bind = () => {
      const sidebar = document.getElementById(SIDEBAR_ID);
      if (sidebar === bound) return;
      bound?.removeEventListener("toggle", onToggle);
      bound = sidebar;
      bound?.addEventListener("toggle", onToggle);
      setMenuOpen(Boolean(bound?.matches(":popover-open")));
    };

    bind();
    document.addEventListener("astro:after-swap", bind);
    return () => {
      document.removeEventListener("astro:after-swap", bind);
      bound?.removeEventListener("toggle", onToggle);
    };
  }, []);

  const current = menuOpen ? null : section;

  return (
    <div
      data-slot="docs-mobile-dock"
      className={cn(
        "fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 h-16 p-2",
        glassSurfaceVariants(),
        "min-[50rem]:hidden",
      )}
    >
      <AnimatedTabs
        variant="pill"
        className={cn(
          "h-full w-full bg-transparent!",
          "**:data-[slot=animated-tabs-indicator]:bg-primary-container",
        )}
      >
        <DockLink active={current === "home"} label={isZh ? "首页" : "Home"} href={base || "/"}>
          <HomeRounded />
        </DockLink>
        <DockLink
          active={current === "docs"}
          label={isZh ? "使用文档" : "Docs"}
          href={`${base}/introduction/`}
        >
          <MenuBookRounded />
        </DockLink>
        <DockLink
          active={current === "transform"}
          label={isZh ? "转换示例" : "Transform Examples"}
          href={`${base}/transform-examples/custom-routing/`}
        >
          <ConversionPathRounded />
        </DockLink>
        <DockLink
          active={current === "download"}
          label={isZh ? "下载" : "Download"}
          href={`${base}/download/`}
        >
          <DownloadRounded />
        </DockLink>
        <AnimatedTabsItem
          isActive={menuOpen}
          className={ITEM_CLASS}
          data-active={String(menuOpen)}
          data-slot="animated-tabs-item"
          aria-label={isZh ? "页面目录" : "Menu"}
          aria-expanded={menuOpen}
          // Native popover invoker: toggles Starlight's sidebar popover without JavaScript state.
          {...{ popoverTarget: SIDEBAR_ID }}
        >
          <MenuRounded />
        </AnimatedTabsItem>
      </AnimatedTabs>
    </div>
  );
}
