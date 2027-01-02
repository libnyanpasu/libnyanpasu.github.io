# Documentation style

Rules for prose, structure, Chinese typography, and bilingual consistency across the Clash Nyanpasu documentation site (`src/content/docs/` and `chains/*/readme*.md`). The style aligns with **Linear Docs** and **GitHub Docs** (concise, restrained, scannable, and free of filler), and incorporates the [Chinese Copywriting Guidelines (`sparanoid/chinese-copywriting-guidelines`)](https://github.com/sparanoid/chinese-copywriting-guidelines) for Simplified Chinese typography.

[中文](style.zh-cn.md)

## Core principles

1. **Be concise and restrained.** Lead with the answer, action, or behavior. Cut throat-clearing intros, filler transitions, promotional adjectives, and emotional punctuation (no exclamation marks in technical prose).
2. **Do not explain common knowledge.** Treat standard networking, OS, and developer concepts—such as proxies, HTTP/HTTPS, SOCKS5, DNS, IPv4/IPv6, TCP/UDP, TLS, YAML, JSON, Git, SSH, Docker, `PATH`, symlinks, environment variables, and regular expressions—as known. Name them directly without writing textbook paragraphs.
3. **Offload supplementary concepts with links or footnotes.** When a domain-specific, core-specific, or advanced concept needs extra context, keep the main flow short and point the reader to it on demand:
   - Use an **internal cross-reference** (`[Core selection and compatibility](../../networking/cores-and-runtime/)`) when another page on the site already explains it. Follow [Search and AI-agent output](seo.md#links-between-pages) (current path, trailing slash, never a redirect).
   - Use an **external reference link** for upstream core specifications or OS documentation.
   - Use a **Markdown footnote** (`[^1]` with `[^1]: ...` at the bottom of the page) for brief, page-local context that would interrupt a procedure, table, or bullet list if placed inline.
4. **Match tone and structure across English and Simplified Chinese.** Keep `X.md` / `X.zh-cn.md` and `src/content/docs/...` / `src/content/docs/zh-cn/...` in sync in the same commit. Both languages must be equally direct and idiomatic, with no translationese.

## Voice and wording

- **Active voice, present tense, second person.** Address the reader as "you" and use direct imperatives in steps (`Open **Settings → Clash → Core Manager**.`).
- **Avoid hype and filler.** Do not write promotional or vague phrases such as _seamless_, _effortlessly_, _dramatically_, _master_, _true multi-core manager_, _battle-tested_, or rhetorical openers like _Want to…?_. State the concrete behavior instead.
- **Keep one language per locale.** Do not add Chinese UI translations in parentheses on English pages (for example, write **Allow LAN**, not **Allow LAN (`允许局域网连接`)**). On Chinese pages, keep English only for untranslated config keys, CLI commands, protocol names, or UI labels that appear in English in the app.
- **One idea per paragraph or bullet.** Keep paragraphs to 1–3 short sentences. Split multi-clause bullets into separate items or a compact table.

## Structure and formatting

- **Headings.** Use sentence case in English (`## Configure network rules`). Keep headings short and descriptive without marketing prefixes or numbering unless the sections are strictly sequential steps.
- **UI elements and paths.** Bold visible UI labels and join menu paths with `→`: **Settings → System → Proxy**. Do not mix `>` and `→`.
- **Code and literal values.** Format config keys (`mixed-port`), file paths (`profiles.yaml`), CLI commands (`nyanpasu-cli`), environment variables (`HTTPS_PROXY`), and exact option values (`fake-ip`, `rule`) as inline code.
- **Procedures.** Use numbered lists or `<Steps>` for sequential instructions, one action per step.
- **Callouts (`<Aside>` / `:::`).** Reserve callouts for genuine warnings, irreversible side effects, permission requirements, or hard constraints. Do not wrap ordinary explanations in callouts.
- **Footnotes.** Use standard GFM footnote syntax (`[^1]` inline, `[^1]: ...` grouped at the end of the document). Keep each footnote to 1–2 sentences and link to an authoritative page when deeper reading helps.

## Chinese typography

Simplified Chinese pages follow the [Chinese Copywriting Guidelines (`sparanoid/chinese-copywriting-guidelines`)](https://github.com/sparanoid/chinese-copywriting-guidelines), adapted for Markdown/MDX and kept compatible with the repository's `oxfmt` (`pnpm fmt:check`) and `oxlint` (`pnpm lint`) rules.

- **Spacing.**
  - Add one half-width space between Chinese characters and Latin letters (`在 Windows 和 macOS 上运行 Clash Nyanpasu`) and between Chinese characters and digits (`保留最近 30 天记录`).
  - Add one half-width space between digits and units (`10 MiB`, `500 ms`, `10 Gbps`), except `%` and `°` (`15%`, `90°`).
  - Do not add spaces adjacent to full-width punctuation (`，。：；？！、（）《》“”‘’`). Place trailing punctuation outside bold spans (`**规则模式**：`, not `**规则模式：** `); when a bold span itself ends with full-width punctuation before CJK or Latin text (such as `**简单（Simple）** 档位`), keep a single space after the closing `**` so CommonMark parses emphasis reliably.
  - Treat inline code spans like Latin text: add a space next to Chinese characters (``开启 `allow-lan` 后``), and no space next to full-width punctuation (``配置键（`mixed-port`）``).
  - For Markdown links, follow the visible boundary characters: add a space when Chinese text meets a link that starts or ends with Latin letters, digits, or inline code (`参见 [Clash 配置字段参考](../field-reference/)`), and omit spaces when Chinese text meets Chinese link text (`详见[安装](../getting-started/install/)`) or full-width punctuation.
  - Use unspaced full-width em-dashes (`——`) and ellipses (`……`) in Chinese prose, and an unspaced en-dash (`–`) for numeric ranges (`1–365`, `30–60 秒`). Do not use `--` or `...` in Chinese prose.
- **Punctuation.**
  - Use full-width Chinese punctuation (`，。：；？！、（）《》`) in Chinese prose, including parentheses (`（默认）`, not `(默认)`). Keep half-width punctuation only inside code spans, standard technical notation (`HTTP(S)`), complete embedded English sentences or titles, and verbatim app UI labels.
  - Never repeat punctuation (`！！`, `？？`, `。。`), and avoid exclamation marks in technical prose.
  - **Quotation marks**: standardize on full-width curly quotes (`“”`, nested `‘’`) in Simplified Chinese prose (matching GB/T 15834; `chinese-copywriting-guidelines` lists `「」`/`『』` vs `“”`/`‘’` as a preference). Keep corner quotes (`「」`) only when quoting an exact app UI label that uses them (such as **展开「include-all」字段**).
- **Numbers.** Always use half-width Arabic numerals (`0–9`), never full-width numerals (`１０００`).
- **Proper nouns and abbreviations.**
  - Match official capitalization for brands, products, protocols, and standards: `GitHub`, `macOS`, `iOS`, `Windows`, `Linux`, `WebDAV`, `YAML`, `JSON`, `JavaScript`, `TypeScript`, `Lua`, `SOCKS5`, `HTTP`, `HTTPS`, `DNS`, `DoH`, `DoT`, `IPv4`, `IPv6`, `TCP`, `UDP`, `TLS`, `QUIC`, `eBPF`, `Wi-Fi`, `WinGet`, `AppImage`, `OpenWrt`, `PowerShell`, `WebView2`, `Markdown`, `Emoji`, `Clash Nyanpasu`, `Mihomo`, `Clash Rust`, `Meow`.
  - Avoid informal abbreviations in running prose (write `JavaScript` rather than `JS`, `TypeScript` rather than `TS`, `Shadowsocks` rather than `SS`; compact abbreviations are acceptable only in tight tables or diagrams).

## Exceptions

- **Verbatim third-party documents** (such as `troubleshooting/how-to-ask.mdx`) keep their original text.
- **Author policy statements** (such as `troubleshooting/issues.mdx`) preserve the maintainer's stated policy and intent.

## Quick checklist

Before opening a pull request that adds or edits documentation:

- Every paragraph leads with what Nyanpasu does or what the user should do.
- Common technical terms are named directly rather than explained from scratch.
- Non-obvious background details use cross-references or Markdown footnotes instead of interrupting the main path.
- English and Chinese pages stay aligned in structure, facts, links, and restraint, with no stray cross-locale parentheticals.
- Simplified Chinese pages follow the Chinese typography rules above (CJK/Latin/digit/unit spacing, full-width punctuation, curly quotes, half-width numerals, and official proper-noun casing).
- All links follow [Search and AI-agent output](seo.md), and `pnpm check`, `pnpm lint`, `pnpm fmt:check`, `pnpm test:llm`, `pnpm exec astro build`, and `pnpm check:site` pass.
