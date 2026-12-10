// Converts the MDX of a docs page into plain Markdown for AI agents and `llms.txt`.
//
// The docs only use a handful of Starlight components, so a line-based converter that
// leaves fenced code untouched is enough. It has no dependencies so it can be unit-tested
// with `node --test` (see `scripts/llm-markdown.test.ts`).

export interface MdxToMarkdownOptions {
  /** Absolute URL of the rendered page. Relative links are resolved against it. */
  pageUrl: string;
  /** Renders `<ChainExamplePage dir="chains/dns" lang="zh-cn" />` as finished Markdown. */
  expandChainExample?: (dir: string, lang: string | undefined) => string;
}

const ASIDE_LABELS: Record<string, string> = {
  note: "Note",
  tip: "Tip",
  caution: "Caution",
  danger: "Danger",
};

// Components that only structure the page and carry no text of their own.
const STRUCTURAL_TAGS = new Set(["Tabs", "Steps", "CardGrid"]);

const LINK_PATTERN = /\]\(\s*(<[^>]*>|[^)\s]*)((?:\s+"[^"]*")?)\s*\)/g;

/** Reads `name="value"`, `name='value'` and `name={"value"}` attributes. */
function parseAttributes(source: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  const pattern =
    /([A-Za-z][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*"([^"]*)"\s*\}|\{\s*`([^`]*)`\s*\})/g;
  for (const match of source.matchAll(pattern)) {
    attributes[match[1]] = match[2] ?? match[3] ?? match[4] ?? match[5];
  }
  return attributes;
}

/** Index of the `>` that closes the tag starting at the beginning of `source`, or -1. */
function findTagEnd(source: string): number {
  let quote: string | null = null;
  for (let index = 0; index < source.length; index++) {
    const char = source[index];
    if (quote) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === ">") {
      return index;
    }
  }
  return -1;
}

/** Percent-decodes only the parts that are entirely non-ASCII, such as Chinese anchors. */
function decodeReadable(url: string): string {
  return url.replace(/(?:%[0-9A-F]{2})+/gi, (encoded) => {
    try {
      const decoded = decodeURIComponent(encoded);
      return [...decoded].every((char) => char.charCodeAt(0) > 127) ? decoded : encoded;
    } catch {
      return encoded;
    }
  });
}

/** Rewrites relative Markdown links as absolute URLs, leaving inline code alone. */
export function absolutizeLinks(line: string, pageUrl: string): string {
  return line
    .split(/(`+[^`]*`+)/)
    .map((part, index) => {
      if (index % 2 === 1) return part;
      return part.replace(LINK_PATTERN, (match, rawTarget: string, title: string) => {
        const target = rawTarget.replace(/^<|>$/g, "");
        if (!target || /^[a-z][a-z\d+.-]*:/i.test(target) || target.startsWith("//")) return match;
        try {
          return `](${decodeReadable(new URL(target, pageUrl).href)}${title})`;
        } catch {
          return match;
        }
      });
    })
    .join("");
}

export function mdxToMarkdown(source: string, options: MdxToMarkdownOptions): string {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const out: string[] = [];

  let fence: string | null = null;
  let fenceIndent = 0;
  let inComment = false;
  let skippingImport = false;
  let inAside = false;

  const ensureBlank = () => {
    if (out.length > 0 && out[out.length - 1] !== "") out.push("");
  };

  // Prose inside an aside is indented by the formatter; code keeps its own indentation.
  const emit = (line: string, dedent = true) => {
    if (!inAside) {
      out.push(line);
    } else {
      out.push(line.trim() === "" ? ">" : `> ${dedent ? line.replace(/^ {1,2}/, "") : line}`);
    }
  };

  const startAside = (type: string, title: string | undefined) => {
    if (inAside) endAside();
    ensureBlank();
    const label = ASIDE_LABELS[type] ?? "Note";
    out.push(`> **${title ? `${label}: ${title}` : label}**`, ">");
    inAside = true;
  };

  const endAside = () => {
    inAside = false;
    out.push("");
  };

  const emitText = (line: string) => {
    const text = line.replace(/<Badge\b[^>]*?\btext="([^"]*)"[^>]*\/>/g, "($1)");
    emit(absolutizeLinks(text, options.pageUrl));
  };

  for (let index = 0; index < lines.length; index++) {
    let line = lines[index];

    if (fence) {
      const closing = line.match(/^\s{0,3}(`{3,}|~{3,})\s*$/);
      emit(fenceIndent ? line.replace(new RegExp(`^ {1,${fenceIndent}}`), "") : line, false);
      if (closing && closing[1][0] === fence[0] && closing[1].length >= fence.length) fence = null;
      continue;
    }

    const opening = line.match(/^( {0,3})(`{3,}|~{3,})/);
    if (opening) {
      fence = opening[2];
      fenceIndent = opening[1].length;
      emit(line.slice(fenceIndent), false);
      continue;
    }

    if (inComment) {
      if (line.includes("*/}")) inComment = false;
      continue;
    }
    if (/^\s*\{\/\*(?!.*\*\/\})/.test(line)) {
      inComment = true;
      continue;
    }
    if (/\{\/\*.*?\*\/\}/.test(line)) {
      const stripped = line.replace(/\{\/\*.*?\*\/\}/g, "");
      if (stripped.trim() === "") continue;
      line = stripped;
    }

    if (skippingImport) {
      if (/\bfrom\s+["'][^"']+["'];?\s*$/.test(line)) skippingImport = false;
      continue;
    }
    if (/^import\s/.test(line)) {
      const complete = /\bfrom\s+["'][^"']+["'];?\s*$/.test(line) || /^import\s+["']/.test(line);
      if (!complete) skippingImport = true;
      continue;
    }

    const directive = line.match(/^:::(note|tip|caution|danger)(?:\[([^\]]*)\])?\s*$/);
    if (directive) {
      startAside(directive[1], directive[2]);
      continue;
    }
    if (/^:::\s*$/.test(line)) {
      if (inAside) endAside();
      continue;
    }

    const tagStart = line.match(/^\s*<(\/?)([A-Z][A-Za-z\d]*)\b/);
    if (tagStart && tagStart[2] !== "Badge") {
      // A tag may spread its attributes over several lines.
      let tag = line;
      while (findTagEnd(tag) === -1 && index + 1 < lines.length) tag += ` ${lines[++index].trim()}`;
      const end = findTagEnd(tag);
      const head = end === -1 ? tag : tag.slice(0, end + 1);
      const rest = end === -1 ? "" : tag.slice(end + 1).trim();
      const attributes = parseAttributes(head);
      const closingTag = tagStart[1] === "/";
      const name = tagStart[2];

      if (name === "Aside") {
        if (closingTag) {
          if (inAside) endAside();
        } else {
          startAside(attributes.type ?? "note", attributes.title);
          const inline = rest.replace(/<\/Aside>\s*$/, "").trim();
          if (inline) emitText(inline);
          if (/<\/Aside>\s*$/.test(rest) && inAside) endAside();
        }
        continue;
      }
      if (STRUCTURAL_TAGS.has(name) || (name === "TabItem" && closingTag)) {
        if (rest) emitText(rest);
        continue;
      }
      if (name === "TabItem") {
        ensureBlank();
        emit(`**${attributes.label ?? "Tab"}**`);
        emit("");
        continue;
      }
      if (name === "LinkCard") {
        const description = attributes.description ? `: ${attributes.description}` : "";
        emitText(`- [${attributes.title ?? attributes.href}](${attributes.href})${description}`);
        continue;
      }
      if (name === "ChainExamplePage" && options.expandChainExample) {
        ensureBlank();
        out.push(options.expandChainExample(attributes.dir ?? "", attributes.lang).trim(), "");
        continue;
      }
    }

    emitText(line);
  }

  if (inAside) endAside();

  return `${out
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()}\n`;
}
