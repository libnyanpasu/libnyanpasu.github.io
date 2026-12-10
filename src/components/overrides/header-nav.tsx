import DownloadRounded from "~icons/material-symbols/download-rounded";
import ConversionPathRounded from "~icons/material-symbols/conversion-path-rounded";
import HomeRounded from "~icons/material-symbols/home-rounded";
import MenuBookRounded from "~icons/material-symbols/menu-book-rounded";
import { Button } from "@nyanpasu/ui";
import { cn } from "@nyanpasu/utils";
import type { ReactNode } from "react";

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <Button
      asChild
      variant="basic"
      size="xs"
      className={cn(
        "gap-1.5 px-3 text-xs font-medium no-underline",
        active
          ? "bg-on-secondary-container/12 text-on-secondary-container font-semibold"
          : "text-on-secondary-container/80 hover:text-on-secondary-container",
      )}
    >
      <a href={href} aria-current={active ? "page" : undefined} className="no-underline">
        {children}
      </a>
    </Button>
  );
}

export default function HeaderNav({
  base,
  locale,
  isDocs,
  isTransformExamples,
}: {
  base: string;
  locale: "en" | "zh-cn";
  isDocs: boolean;
  isTransformExamples: boolean;
}) {
  const isZh = locale === "zh-cn";
  return (
    <nav
      aria-label={isZh ? "主视图导航" : "Primary sections"}
      className="hidden items-center gap-1 min-[50rem]:flex"
    >
      <NavLink href={base || "/"}>
        <HomeRounded className="size-4" aria-hidden />
        {isZh ? "首页" : "Home"}
      </NavLink>
      <NavLink href={`${base}/introduction/`} active={isDocs}>
        <MenuBookRounded className="size-4" aria-hidden />
        {isZh ? "使用文档" : "Docs"}
      </NavLink>
      <NavLink href={`${base}/transform-examples/custom-routing/`} active={isTransformExamples}>
        <ConversionPathRounded className="size-4" aria-hidden />
        {isZh ? "转换示例" : "Transform Examples"}
      </NavLink>
      <NavLink href={`${base}/download/`}>
        <DownloadRounded className="size-4" aria-hidden />
        {isZh ? "下载 v2.0" : "Download"}
      </NavLink>
    </nav>
  );
}
