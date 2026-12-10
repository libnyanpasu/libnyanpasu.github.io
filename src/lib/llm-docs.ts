// Plain-Markdown views of the docs for AI agents: one `.md` per page, `llms.txt`, and
// `llms-full.txt`. All of them are built from the same content collection as the HTML pages.
import { getCollection } from "astro:content";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { mdxToMarkdown } from "./llm-markdown";
import { SITE_NAME } from "./seo";

export type DocLocale = "en" | "zh-cn";

export interface DocPage {
  /** Collection id, such as `features/proxy-chain` or `zh-cn/features/proxy-chain`. */
  id: string;
  locale: DocLocale;
  title: string;
  description?: string;
  /** Canonical HTML page. */
  url: string;
  /** Plain-Markdown twin of the page. */
  markdownUrl: string;
  group: { key: string; label: string; order: number };
  order: number;
  /** The complete Markdown document, ready to serve. */
  markdown: string;
}

const DOCS_ROOT = join(process.cwd(), "src/content/docs");
const SCRIPT_FILES = [
  { file: "script.yaml", label: "YAML Overlay", language: "yaml" },
  { file: "script.js", label: "JavaScript", language: "js" },
  { file: "script.lua", label: "Lua", language: "lua" },
] as const;

const OVERVIEW_GROUP: Record<DocLocale, string> = { en: "Overview", "zh-cn": "概览" };

function stripFrontmatter(markdown: string): string {
  return markdown.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
}

/** `label` and `order` of a docs directory, from its `_dir.yaml`. */
function readGroup(locale: DocLocale, key: string): DocPage["group"] {
  if (!key) return { key, label: OVERVIEW_GROUP[locale], order: -1 };
  const file = join(DOCS_ROOT, locale === "zh-cn" ? "zh-cn" : "", key, "_dir.yaml");
  const yaml = existsSync(file) ? readFileSync(file, "utf-8") : "";
  const label = yaml.match(/^label:\s*["']?(.+?)["']?\s*$/m)?.[1] ?? key;
  const order = Number(yaml.match(/^order:\s*(-?\d+(?:\.\d+)?)\s*$/m)?.[1] ?? 99);
  return { key, label, order };
}

/** Readme and scripts of a transform example, as the example page shows them. */
function expandChainExample(dir: string, lang: string | undefined, pageUrl: string): string {
  const isZh = lang === "zh-cn";
  const root = join(process.cwd(), dir);
  const readmeFile = join(root, isZh ? "readme.zh-cn.md" : "readme.md");
  const readme = existsSync(readmeFile)
    ? mdxToMarkdown(stripFrontmatter(readFileSync(readmeFile, "utf-8")), { pageUrl })
    : "";

  const scripts = SCRIPT_FILES.flatMap(({ file, label, language }) => {
    const path = join(root, file);
    if (!existsSync(path)) return [];
    const code = readFileSync(path, "utf-8").trimEnd();
    const marker = code.includes("```") ? "````" : "```";
    return [`### ${label}\n\n${marker}${language}\n${code}\n${marker}`];
  });

  return [
    readme.trim(),
    scripts.length > 0 ? `## ${isZh ? "脚本" : "Scripts"}\n\n${scripts.join("\n\n")}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Every published docs page as Markdown, English first, in sidebar order. */
export async function getDocPages(): Promise<DocPage[]> {
  const site = new URL(import.meta.env.SITE);
  const entries = await getCollection("docs");

  const pages = entries
    .filter((entry) => entry.data.template !== "splash" && entry.data.draft !== true)
    .map((entry): DocPage => {
      const locale: DocLocale = entry.id.startsWith("zh-cn/") ? "zh-cn" : "en";
      const path = locale === "zh-cn" ? entry.id.slice("zh-cn/".length) : entry.id;
      const url = new URL(`/${entry.id}/`, site).href;
      const { title, description } = entry.data;

      const body = mdxToMarkdown(entry.body ?? "", {
        pageUrl: url,
        expandChainExample: (dir, lang) => expandChainExample(dir, lang, url),
      });
      const markdown = [`# ${title}`, description ? `> ${description}` : "", `Source: ${url}`, body]
        .filter(Boolean)
        .join("\n\n");

      return {
        id: entry.id,
        locale,
        title,
        description,
        url,
        markdownUrl: new URL(`/${entry.id}.md`, site).href,
        group: readGroup(locale, path.includes("/") ? path.split("/")[0] : ""),
        order: entry.data.sidebar?.order ?? 99,
        markdown: `${markdown.trim()}\n`,
      };
    });

  return pages.sort(
    (a, b) =>
      a.locale.localeCompare(b.locale) ||
      a.group.order - b.group.order ||
      a.order - b.order ||
      a.title.localeCompare(b.title),
  );
}

/** `llms.txt`: a short index in the format proposed at https://llmstxt.org. */
export function renderLlmsIndex(pages: DocPage[], summary: string): string {
  const site = new URL(import.meta.env.SITE);
  const sections: string[] = [];

  for (const locale of ["en", "zh-cn"] as const) {
    const localePages = pages.filter((page) => page.locale === locale);
    const groups = [...new Map(localePages.map((page) => [page.group.key, page.group])).values()];
    for (const group of groups) {
      const links = localePages
        .filter((page) => page.group.key === group.key)
        .map(
          (page) =>
            `- [${page.title}](${page.markdownUrl})${page.description ? `: ${page.description}` : ""}`,
        );
      const heading = locale === "zh-cn" ? `简体中文 · ${group.label}` : group.label;
      sections.push(`## ${heading}\n\n${links.join("\n")}`);
    }
  }

  const intro = [
    `# ${SITE_NAME}`,
    `> ${summary}`,
    "The documentation is published in English and Simplified Chinese (简体中文). For agents:",
    [
      "- Every documentation page also exists as plain Markdown: take the page URL, drop the trailing slash, and append `.md`.",
      `- [Complete English documentation](${new URL("/llms-full.txt", site).href}): every page in one Markdown file.`,
      `- [完整简体中文文档](${new URL("/zh-cn/llms-full.txt", site).href}): every page in one Markdown file.`,
      `- [Download page](${new URL("/download/", site).href}): installers for Windows, macOS and Linux.`,
      "- [Application source code](https://github.com/libnyanpasu/clash-nyanpasu): the Clash Nyanpasu client.",
      "- [Documentation source code](https://github.com/libnyanpasu/libnyanpasu.github.io): this website.",
    ].join("\n"),
  ];

  return `${[...intro, ...sections].join("\n\n")}\n`;
}

/** `llms-full.txt`: every page of one language in a single Markdown file. */
export function renderLlmsFull(pages: DocPage[], locale: DocLocale): string {
  const site = new URL(import.meta.env.SITE);
  const title = `${SITE_NAME} documentation (${locale === "zh-cn" ? "简体中文" : "English"})`;
  const intro = `# ${title}\n\n> All pages in one file. Index of every page: ${new URL("/llms.txt", site).href}`;
  const body = pages
    .filter((page) => page.locale === locale)
    .map((page) => page.markdown.trim())
    .join("\n\n---\n\n");

  return `${intro}\n\n---\n\n${body}\n`;
}
