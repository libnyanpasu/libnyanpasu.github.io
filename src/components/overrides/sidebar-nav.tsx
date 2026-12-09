import AccountTreeRounded from "~icons/material-symbols/account-tree-rounded";
import ArticleRounded from "~icons/material-symbols/article-rounded";
import AutoAwesomeRounded from "~icons/material-symbols/auto-awesome-rounded";
import CloudSyncRounded from "~icons/material-symbols/cloud-sync-rounded";
import ConversionPathRounded from "~icons/material-symbols/conversion-path-rounded";
import DashboardRounded from "~icons/material-symbols/dashboard-rounded";
import DatabaseRounded from "~icons/material-symbols/database-rounded";
import DesktopWindowsRounded from "~icons/material-symbols/desktop-windows-rounded";
import DevicesRounded from "~icons/material-symbols/devices-rounded";
import DnsRounded from "~icons/material-symbols/dns-rounded";
import DownloadRounded from "~icons/material-symbols/download-rounded";
import EditNoteRounded from "~icons/material-symbols/edit-note-rounded";
import FilterAltRounded from "~icons/material-symbols/filter-alt-rounded";
import ForumRounded from "~icons/material-symbols/forum-rounded";
import HealthAndSafetyRounded from "~icons/material-symbols/health-and-safety-rounded";
import InfoRounded from "~icons/material-symbols/info-rounded";
import LayersRounded from "~icons/material-symbols/layers-rounded";
import LinkRounded from "~icons/material-symbols/link-rounded";
import ListAltRounded from "~icons/material-symbols/list-alt-rounded";
import MemoryRounded from "~icons/material-symbols/memory-rounded";
import MenuBookRounded from "~icons/material-symbols/menu-book-rounded";
import MergeRounded from "~icons/material-symbols/merge-rounded";
import PaletteRounded from "~icons/material-symbols/palette-rounded";
import PolicyRounded from "~icons/material-symbols/policy-rounded";
import PublicRounded from "~icons/material-symbols/public-rounded";
import QuizRounded from "~icons/material-symbols/quiz-rounded";
import RocketLaunchRounded from "~icons/material-symbols/rocket-launch-rounded";
import RouteRounded from "~icons/material-symbols/route-rounded";
import SettingsEthernetRounded from "~icons/material-symbols/settings-ethernet-rounded";
import SportsEsportsRounded from "~icons/material-symbols/sports-esports-rounded";
import TerminalRounded from "~icons/material-symbols/terminal-rounded";
import TuneRounded from "~icons/material-symbols/tune-rounded";
import VpnLockRounded from "~icons/material-symbols/vpn-lock-rounded";
import WifiRounded from "~icons/material-symbols/wifi-rounded";
import {
  NavigationList,
  NavigationListGroup,
  NavigationListItem,
  NavigationListItemIcon,
  NavigationListItemText,
  type NavigationListItemColor,
} from "@nyanpasu/ui";
import { useEffect, useState, type ComponentType } from "react";

export interface SidebarNavItem {
  label: string;
  href: string;
  current: boolean;
  attrs: Record<string, unknown>;
}

export type SidebarNavEntry =
  | { type: "link"; item: SidebarNavItem }
  | { type: "group"; label: string; items: SidebarNavItem[] };

const ICON_MAP = {
  dashboard: DashboardRounded,
  rocket: RocketLaunchRounded,
  download: DownloadRounded,
  book: MenuBookRounded,
  info: InfoRounded,
  layers: LayersRounded,
  tune: TuneRounded,
  database: DatabaseRounded,
  article: ArticleRounded,
  transform: AutoAwesomeRounded,
  pipeline: AccountTreeRounded,
  link: LinkRounded,
  dns: DnsRounded,
  route: RouteRounded,
  policy: PolicyRounded,
  vpn: VpnLockRounded,
  merge: MergeRounded,
  filter: FilterAltRounded,
  palette: PaletteRounded,
  ethernet: SettingsEthernetRounded,
  wifi: WifiRounded,
  memory: MemoryRounded,
  list: ListAltRounded,
  desktop: DesktopWindowsRounded,
  sync: CloudSyncRounded,
  public: PublicRounded,
  terminal: TerminalRounded,
  devices: DevicesRounded,
  gaming: SportsEsportsRounded,
  health: HealthAndSafetyRounded,
  quiz: QuizRounded,
  forum: ForumRounded,
  edit: EditNoteRounded,
  "conversion-path": ConversionPathRounded,
} satisfies Record<string, ComponentType<{ className?: string }>>;

type IconKey = keyof typeof ICON_MAP;

const ICON_KEYS = Object.keys(ICON_MAP) as IconKey[];

const COLORS = [
  "blue",
  "purple",
  "green",
  "orange",
  "cyan",
  "pink",
  "yellow",
  "red",
] as const satisfies readonly NavigationListItemColor[];

const PATH_ICONS: readonly (readonly [string, IconKey])[] = [
  ["getting-started/install", "download"],
  ["getting-started/first-connection", "rocket"],
  ["getting-started/concepts", "book"],
  ["transform-examples/dns", "dns"],
  ["transform-examples/custom-routing", "route"],
  ["transform-examples/dialer-proxy-chain", "link"],
  ["transform-examples/loyalsoldier-rules", "policy"],
  ["transform-examples/mihomo-tailscale", "vpn"],
  ["transform-examples/multi-sub-prefix", "merge"],
  ["transform-examples/node-filter-and-groups", "filter"],
  ["transform-examples/proxy-group-icons", "palette"],
  ["features/profiles-and-subscriptions", "layers"],
  ["features/proxies-and-groups", "tune"],
  ["features/providers", "database"],
  ["features/connections-rules-traffic", "dashboard"],
  ["features/logs", "article"],
  ["features/transform-engines", "transform"],
  ["features/pipeline-and-debugging", "pipeline"],
  ["features/proxy-chain", "conversion-path"],
  ["networking/system-proxy-tun", "ethernet"],
  ["networking/network-rules", "wifi"],
  ["networking/dns-and-hosts", "dns"],
  ["networking/cores-and-runtime", "memory"],
  ["networking/field-reference", "list"],
  ["integrations/desktop-efficiency", "desktop"],
  ["integrations/theme-and-css", "palette"],
  ["integrations/storage-backup-sync", "sync"],
  ["integrations/remote-access-and-webui", "public"],
  ["integrations/cli-and-ai-agents", "terminal"],
  ["recipes/developer-tools-proxy", "terminal"],
  ["recipes/apps-and-lan-sharing", "devices"],
  ["recipes/gaming-and-stun", "gaming"],
  ["recipes/routing-and-landing-tips", "route"],
  ["troubleshooting/symptom-guide", "health"],
  ["troubleshooting/faq", "quiz"],
  ["troubleshooting/issues", "forum"],
  ["troubleshooting/how-to-ask", "edit"],
  ["introduction", "info"],
  ["", "dashboard"],
] as const;

function hashIndex(text: string, mod: number): number {
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) >>> 0;
  }
  return hash % mod;
}

function normalizedPath(href: string): string {
  return href.replace(/^\/zh-cn(?=\/|$)/, "").replace(/^\/+|\/+$/g, "");
}

function matchesPath(href: string, pathname: string): boolean {
  return normalizedPath(href) === normalizedPath(pathname);
}

function readString(attrs: Record<string, unknown>, key: string): string | undefined {
  const value = attrs[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

function resolveIconKey(item: SidebarNavItem): IconKey {
  const explicit = readString(item.attrs, "data-nyan-icon");
  if (explicit && explicit in ICON_MAP) return explicit as IconKey;

  const path = normalizedPath(item.href);
  const matched = PATH_ICONS.find(([prefix]) => path === prefix || path.startsWith(`${prefix}/`));
  return matched?.[1] ?? ICON_KEYS[hashIndex(item.label, ICON_KEYS.length)];
}

function resolveColor(item: SidebarNavItem): NavigationListItemColor {
  const explicit = readString(item.attrs, "data-nyan-color");
  if (explicit && COLORS.includes(explicit as (typeof COLORS)[number])) {
    return explicit as NavigationListItemColor;
  }
  return COLORS[hashIndex(item.label, COLORS.length)];
}

function resolveSubtitle(item: SidebarNavItem, isZh: boolean): string {
  const en = readString(item.attrs, "data-nyan-subtitle");
  const zh = readString(item.attrs, "data-nyan-subtitle-zh");
  return (isZh ? (zh ?? en) : (en ?? zh)) ?? "";
}

function NavLink({
  item,
  isZh,
  mounted,
  current,
}: {
  item: SidebarNavItem;
  isZh: boolean;
  mounted: boolean;
  current: boolean;
}) {
  const color = resolveColor(item);
  const Icon = ICON_MAP[resolveIconKey(item)];
  const subtitle = resolveSubtitle(item, isZh);

  return (
    <NavigationListItem asChild active={current}>
      <a
        href={item.href}
        aria-current={current ? "page" : undefined}
        className="no-underline"
        {...item.attrs}
      >
        {mounted ? (
          <NavigationListItemIcon color={color}>
            <Icon />
          </NavigationListItemIcon>
        ) : (
          <span className="size-8 shrink-0" aria-hidden />
        )}
        <NavigationListItemText headline={item.label} supporting={subtitle} />
      </a>
    </NavigationListItem>
  );
}

export default function SidebarNav({
  entries,
  transformEntries,
  isTransformExamples,
  label,
  locale,
}: {
  entries: SidebarNavEntry[];
  transformEntries: SidebarNavEntry[];
  isTransformExamples: boolean;
  label: string;
  locale: string;
}) {
  const isZh = locale === "zh-cn";
  // Icons mount only on the client to avoid `@nyanpasu/ui` MaterialShape's
  // server/client clip-path precision mismatch. The island is persisted across
  // navigations, so this happens once and does not flicker on page switches.
  const [mounted, setMounted] = useState(false);
  // Persisted islands keep their original props, so recompute the active item
  // from the live URL after each client-side navigation.
  const [pathname, setPathname] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    const syncPath = () => setPathname(window.location.pathname);
    syncPath();
    document.addEventListener("astro:page-load", syncPath);
    window.addEventListener("popstate", syncPath);
    return () => {
      document.removeEventListener("astro:page-load", syncPath);
      window.removeEventListener("popstate", syncPath);
    };
  }, []);

  const isCurrent = (item: SidebarNavItem) =>
    pathname ? matchesPath(item.href, pathname) : item.current;

  const onTransformExamples = pathname
    ? pathname.replace(/^\/zh-cn(?=\/|$)/, "").startsWith("/transform-examples/")
    : isTransformExamples;
  const visibleEntries =
    onTransformExamples && transformEntries.length > 0 ? transformEntries : entries;

  return (
    <NavigationList aria-label={label} className="gap-4 p-3 pb-24" data-slot="docs-navigation-list">
      {visibleEntries.map((entry, entryIndex) => {
        if (entry.type === "link") {
          return (
            <NavLink
              key={`link-${entry.item.href}`}
              item={entry.item}
              isZh={isZh}
              mounted={mounted}
              current={isCurrent(entry.item)}
            />
          );
        }

        return (
          <NavigationListGroup key={`${entry.label}-${entryIndex}`} label={entry.label}>
            {entry.items.map((item) => (
              <NavLink
                key={item.href}
                item={item}
                isZh={isZh}
                mounted={mounted}
                current={isCurrent(item)}
              />
            ))}
          </NavigationListGroup>
        );
      })}
    </NavigationList>
  );
}
