import {
  readFileSync,
  existsSync,
  readdirSync,
  writeFileSync,
  mkdirSync,
  unlinkSync,
} from "node:fs";
import { join, extname } from "node:path";
import type { StarlightUserConfig } from "@astrojs/starlight/types";

type StarlightSidebarItem = NonNullable<StarlightUserConfig["sidebar"]>[number];

export interface NavItem {
  text: string;
  link: string;
}

export interface SidebarGroup {
  text: string;
  items: NavItem[];
}

export type SidebarEntry = NavItem | SidebarGroup;

const DOCS_ROOT = join(process.cwd(), "src/content/docs");
const DOC_EXTS = new Set([".md", ".mdx"]);
const CHAINS_ROOT = join(process.cwd(), "chains");
const DEFAULT_ORDER = Number.MAX_SAFE_INTEGER;

interface SidebarMetadata {
  label?: string;
  order?: number;
  collapsed?: boolean;
  subtitle?: string;
  icon?: string;
  color?: string;
  promote?: boolean;
}

interface PageMeta {
  order?: number;
  label?: string;
  subtitle?: string;
  icon?: string;
  color?: string;
}

function unquote(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  const quoted = trimmed.match(/^["'](.*)["']$/);
  return (quoted?.[1] ?? trimmed) || undefined;
}

function readSidebarBlock(source: string): Record<string, string> {
  const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1];
  const block = frontmatter?.match(/^sidebar:\s*\r?\n((?:[ \t]+.*(?:\r?\n|$))*)/m)?.[1];
  if (!block) return {};

  const values: Record<string, string> = {};
  for (const line of block.split(/\r?\n/)) {
    const match = line.match(/^\s+([A-Za-z][\w-]*):\s*(.+?)\s*$/);
    if (match) values[match[1]] = match[2];
  }
  return values;
}

function readDirMetadata(relDir: string): SidebarMetadata {
  const p = join(DOCS_ROOT, relDir, "_dir.yaml");
  if (!existsSync(p)) return {};

  const source = readFileSync(p, "utf-8");
  const order = source.match(/^order:\s*(-?\d+(?:\.\d+)?)\s*$/m)?.[1];

  return {
    label: source.match(/^label:\s*["']?(.+?)["']?\s*$/m)?.[1],
    order: order === undefined ? undefined : Number(order),
    collapsed: /^collapsed:\s*true\s*$/m.test(source),
    subtitle: unquote(source.match(/^subtitle:\s*(.+?)\s*$/m)?.[1]),
    icon: unquote(source.match(/^icon:\s*(.+?)\s*$/m)?.[1]),
    color: unquote(source.match(/^color:\s*(.+?)\s*$/m)?.[1]),
    promote: !/^promote:\s*false\s*$/m.test(source),
  };
}

function readPageMeta(pagePath: string): PageMeta {
  if (!existsSync(pagePath)) return {};
  const source = readFileSync(pagePath, "utf-8");
  const sidebar = readSidebarBlock(source);
  const order = sidebar.order;

  return {
    order: order === undefined ? undefined : Number(order),
    label: unquote(sidebar.label),
    subtitle: unquote(sidebar.subtitle),
    icon: unquote(sidebar.icon),
    color: unquote(sidebar.color),
  };
}

interface GroupGateMeta {
  en: SidebarMetadata;
  zh: SidebarMetadata;
}

const groupGateMeta = new WeakMap<object, GroupGateMeta>();

function pageAttrs(en: PageMeta, zh: PageMeta): Record<string, string> | undefined {
  const attrs: Record<string, string> = {};
  if (en.subtitle) attrs["data-nyan-subtitle"] = en.subtitle;
  if (zh.subtitle) attrs["data-nyan-subtitle-zh"] = zh.subtitle;

  const icon = en.icon ?? zh.icon;
  if (icon) attrs["data-nyan-icon"] = icon;

  const color = en.color ?? zh.color;
  if (color) attrs["data-nyan-color"] = color;

  return Object.keys(attrs).length > 0 ? attrs : undefined;
}

function humanizeDirectoryName(name: string): string {
  const value = name.replace(/[-_]+/g, " ");
  return value.charAt(0).toUpperCase() + value.slice(1);
}

interface ReadmeMeta {
  title?: string;
  description?: string;
  order?: number;
}

interface ChainSidebarMeta {
  label: string;
  subtitle: string;
  icon: string;
  color: string;
}

const CHAIN_SIDEBAR: Record<string, { en: ChainSidebarMeta; zh: ChainSidebarMeta }> = {
  "custom-routing": {
    en: {
      label: "Custom Routing",
      subtitle: "Apps, AI groups, and anti-PCDN split routing",
      icon: "route",
      color: "blue",
    },
    zh: {
      label: "自定义分流",
      subtitle: "桌面进程、AI 专组与防 PCDN",
      icon: "route",
      color: "blue",
    },
  },
  "dialer-proxy-chain": {
    en: {
      label: "Proxy Chaining",
      subtitle: "Airport transit with a residential landing IP",
      icon: "link",
      color: "purple",
    },
    zh: {
      label: "链式代理",
      subtitle: "机场前置与静态住宅落地",
      icon: "link",
      color: "purple",
    },
  },
  dns: {
    en: {
      label: "DNS",
      subtitle: "Fake-IP, DoH, and leak protection",
      icon: "dns",
      color: "cyan",
    },
    zh: {
      label: "DNS",
      subtitle: "Fake-IP、DoH 与防泄漏",
      icon: "dns",
      color: "cyan",
    },
  },
  "loyalsoldier-rules": {
    en: {
      label: "Rule Sets",
      subtitle: "Loyalsoldier remote rule overlays",
      icon: "policy",
      color: "green",
    },
    zh: {
      label: "规则集",
      subtitle: "Loyalsoldier 远程规则覆写",
      icon: "policy",
      color: "green",
    },
  },
  "mihomo-tailscale": {
    en: {
      label: "Tailscale",
      subtitle: "Native mesh networking with Mihomo",
      icon: "vpn",
      color: "orange",
    },
    zh: {
      label: "Tailscale",
      subtitle: "Mihomo 原生组网与内网路由",
      icon: "vpn",
      color: "orange",
    },
  },
  "multi-sub-prefix": {
    en: {
      label: "Subscription Prefix",
      subtitle: "Merge subscriptions and deduplicate names",
      icon: "merge",
      color: "pink",
    },
    zh: {
      label: "订阅前缀",
      subtitle: "多订阅加前缀与重名去重",
      icon: "merge",
      color: "pink",
    },
  },
  "node-filter-and-groups": {
    en: {
      label: "Node Filters",
      subtitle: "Clean nodes and build automatic groups",
      icon: "filter",
      color: "yellow",
    },
    zh: {
      label: "节点过滤",
      subtitle: "节点清洗与自动地区分组",
      icon: "filter",
      color: "yellow",
    },
  },
  "proxy-group-icons": {
    en: {
      label: "Group Icons",
      subtitle: "Regex-matched icon sets for proxy groups",
      icon: "palette",
      color: "red",
    },
    zh: {
      label: "策略组图标",
      subtitle: "正则匹配策略组图标",
      icon: "palette",
      color: "red",
    },
  },
};

function yamlString(value: string): string {
  return `"${value.replace(/"/g, '\\"')}"`;
}

/** Unwrap a single-line quoted YAML scalar such as `"A \"quoted\" word"`. */
function parseYamlScalar(raw: string): string {
  if (raw.startsWith('"') && raw.endsWith('"')) {
    try {
      return JSON.parse(raw) as string;
    } catch {
      return raw.slice(1, -1);
    }
  }
  if (raw.startsWith("'") && raw.endsWith("'")) return raw.slice(1, -1).replace(/''/g, "'");
  return raw;
}

/**
 * Resolve a readme's title, description and optional sidebar order, preferring YAML
 * frontmatter `title:` / `order:` and falling back to the first `# Heading`.
 */
function readReadmeMeta(readmePath: string): ReadmeMeta {
  try {
    const md = readFileSync(readmePath, "utf-8");
    const frontmatter = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    let title: string | undefined;
    let description: string | undefined;
    let order: number | undefined;
    if (frontmatter) {
      const titleMatch = frontmatter[1].match(/^title:\s*["']?(.+?)["']?\s*$/m);
      if (titleMatch) title = titleMatch[1];
      const descriptionMatch = frontmatter[1].match(/^description:\s*(.+?)\s*$/m);
      if (descriptionMatch) description = parseYamlScalar(descriptionMatch[1]);
      const orderMatch = frontmatter[1].match(/^order:\s*(-?\d+(?:\.\d+)?)\s*$/m);
      if (orderMatch) order = Number(orderMatch[1]);
    }
    if (!title) {
      const heading = md.match(/^#\s+(.+)/m);
      if (heading) title = heading[1].trim();
    }
    return { title, description, order };
  } catch {
    return {};
  }
}

/**
 * Synchronize auto-generated .mdx pages for each chain example in `chains/`.
 */
function syncChainExamplePages() {
  const enDir = join(DOCS_ROOT, "transform-examples");
  const zhDir = join(DOCS_ROOT, "zh-cn", "transform-examples");

  mkdirSync(enDir, { recursive: true });
  mkdirSync(zhDir, { recursive: true });

  const exampleNames: string[] = [];
  if (existsSync(CHAINS_ROOT)) {
    for (const entry of readdirSync(CHAINS_ROOT, { withFileTypes: true })) {
      if (entry.isDirectory()) exampleNames.push(entry.name);
    }
  }

  const generated = new Set<string>();

  for (const name of exampleNames) {
    const enFile = join(enDir, `${name}.mdx`);
    const zhFile = join(zhDir, `${name}.mdx`);
    generated.add(enFile);
    generated.add(zhFile);

    const enMeta = readReadmeMeta(join(CHAINS_ROOT, name, "readme.md"));
    const zhMeta = readReadmeMeta(join(CHAINS_ROOT, name, "readme.zh-cn.md"));
    const order = enMeta.order ?? zhMeta.order;
    const sidebarMeta = CHAIN_SIDEBAR[name];

    const descriptionLines = (description: string | undefined) =>
      description ? [`description: ${yamlString(description)}`] : [];

    const sidebarLines = (meta: ChainSidebarMeta | undefined) => {
      const lines = ["sidebar:"];
      if (order !== undefined) lines.push(`  order: ${order}`);
      if (meta) {
        lines.push(`  label: ${yamlString(meta.label)}`);
        lines.push(`  subtitle: ${yamlString(meta.subtitle)}`);
        lines.push(`  icon: ${meta.icon}`);
        lines.push(`  color: ${meta.color}`);
      }
      return lines;
    };

    // English
    const enTitle = enMeta.title ?? name;
    const enContent = [
      "---",
      `title: ${yamlString(enTitle)}`,
      ...descriptionLines(enMeta.description),
      ...sidebarLines(sidebarMeta?.en),
      "---",
      "",
      'import ChainExamplePage from "@/components/docs/chain-example-page.astro";',
      "",
      `<ChainExamplePage dir="chains/${name}" />`,
      "",
    ].join("\n");
    writeFileSync(enFile, enContent);

    // Chinese
    const zhTitle = zhMeta.title ?? enMeta.title ?? name;
    const zhContent = [
      "---",
      `title: "${zhTitle.replace(/"/g, '\\"')}"`,
      ...descriptionLines(zhMeta.description),
      ...sidebarLines(sidebarMeta?.zh ?? sidebarMeta?.en),
      "---",
      "",
      'import ChainExamplePage from "@/components/docs/chain-example-page.astro";',
      "",
      `<ChainExamplePage dir="chains/${name}" lang="zh-cn" />`,
      "",
    ].join("\n");
    writeFileSync(zhFile, zhContent);
  }

  // Clean up stale generated files
  for (const dir of [enDir, zhDir]) {
    for (const entry of readdirSync(dir)) {
      if (!DOC_EXTS.has(extname(entry))) continue;
      const name = entry.replace(/\.mdx?$/, "");
      if (name === "index") continue;
      const fullPath = join(dir, entry);
      if (!generated.has(fullPath)) {
        unlinkSync(fullPath);
      }
    }
  }
}

// Generate .mdx stubs before the sidebar is built
syncChainExamplePages();

type SidebarGroupItem = Extract<StarlightSidebarItem, { items: unknown[] }>;

function isGroupItem(item: StarlightSidebarItem): item is SidebarGroupItem {
  return typeof item === "object" && item !== null && "items" in item;
}

function isSlugItem(
  item: StarlightSidebarItem,
): item is Extract<StarlightSidebarItem, { slug: string }> {
  return typeof item === "object" && item !== null && "slug" in item;
}

function firstSlug(items: StarlightSidebarItem[]): string | undefined {
  for (const item of items) {
    if (isSlugItem(item)) return item.slug;
    if (isGroupItem(item)) {
      const nested = firstSlug(item.items);
      if (nested) return nested;
    }
  }
  return undefined;
}

function countLinks(items: StarlightSidebarItem[]): number {
  return items.reduce((total, item) => total + (isGroupItem(item) ? countLinks(item.items) : 1), 0);
}

function makeGateway(group: SidebarGroupItem): StarlightSidebarItem | undefined {
  const slug = firstSlug(group.items);
  if (!slug) return undefined;

  const meta = groupGateMeta.get(group);
  const count = countLinks(group.items);
  const attrs: Record<string, string> = {
    "data-nyan-subtitle": meta?.en.subtitle ?? `${count} examples in this section`,
    "data-nyan-subtitle-zh": meta?.zh.subtitle ?? meta?.en.subtitle ?? `本组共 ${count} 个示例`,
    "data-nyan-icon": meta?.en.icon ?? meta?.zh.icon ?? "conversion-path",
    "data-nyan-color": meta?.en.color ?? meta?.zh.color ?? "cyan",
  };

  return {
    slug,
    label: group.label,
    translations: group.translations,
    attrs,
  };
}

/**
 * The gallery-style sidebar cannot nest collapsible groups. Folders that
 * contain subfolders are promoted to their own top-level section, and the
 * parent section keeps one entry pointing at the promoted section's first page.
 */
function hoistNestedGroups(items: StarlightSidebarItem[]): StarlightSidebarItem[] {
  const promoted: StarlightSidebarItem[] = [];

  const visit = (list: StarlightSidebarItem[]): StarlightSidebarItem[] =>
    list.map((item) => {
      if (!isGroupItem(item)) return item;

      const direct: StarlightSidebarItem[] = [];
      for (const child of item.items) {
        if (isGroupItem(child)) {
          const gateway = makeGateway(child);
          const childMeta = groupGateMeta.get(child);
          const shouldPromote = childMeta?.en.promote !== false && childMeta?.zh.promote !== false;

          if (shouldPromote) {
            promoted.push({ ...child, items: visit(child.items) });
          }
          if (gateway) direct.push(gateway);
        } else {
          direct.push(child);
        }
      }

      return { ...item, items: direct };
    });

  const topLevel = visit(items);
  return [...promoted, ...topLevel];
}

/** Build the complete sidebar recursively from the docs directory. */
function buildDirItems(dir: string): StarlightSidebarItem[] {
  const absPath = join(DOCS_ROOT, dir);
  const entries = readdirSync(absPath, { withFileTypes: true })
    .filter((entry) => !entry.name.startsWith("_") && !entry.name.startsWith("."))
    .filter((entry) => !(dir === "" && entry.isDirectory() && entry.name === "zh-cn"))
    .flatMap((entry): { item: StarlightSidebarItem; order: number; key: string }[] => {
      const fullPath = join(absPath, entry.name);

      if (entry.isDirectory()) {
        const relDir = dir ? `${dir}/${entry.name}` : entry.name;
        const items = buildDirItems(relDir);
        if (items.length === 0) return [];

        const metadata = readDirMetadata(relDir);
        const localizedMetadata = readDirMetadata(`zh-cn/${relDir}`);
        const groupItem: SidebarGroupItem = {
          label: metadata.label ?? humanizeDirectoryName(entry.name),
          ...(localizedMetadata.label
            ? { translations: { "zh-CN": localizedMetadata.label } }
            : {}),
          collapsed: metadata.collapsed || localizedMetadata.collapsed,
          items,
        };
        groupGateMeta.set(groupItem, { en: metadata, zh: localizedMetadata });

        return [
          {
            item: groupItem,
            order: metadata.order ?? DEFAULT_ORDER,
            key: relDir,
          },
        ];
      }

      if (!DOC_EXTS.has(extname(entry.name))) return [];

      const name = entry.name.replace(/\.mdx?$/, "");
      if (dir === "" && name === "index") return [];
      const slug = dir ? `${dir}/${name}` : name;
      const meta = readPageMeta(fullPath);
      const zhPath = join(DOCS_ROOT, "zh-cn", dir, entry.name);
      const attrs = pageAttrs(meta, readPageMeta(zhPath));
      const item: StarlightSidebarItem = { slug, ...(attrs ? { attrs } : {}) };

      return [
        {
          item,
          order: meta.order ?? DEFAULT_ORDER,
          key: slug,
        },
      ];
    });

  return entries
    .sort((a, b) => a.order - b.order || a.key.localeCompare(b.key, "en"))
    .map(({ item }) => item);
}

export const sidebar: StarlightSidebarItem[] = hoistNestedGroups(buildDirItems(""));
