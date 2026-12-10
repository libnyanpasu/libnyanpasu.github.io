# 搜索与 AI 代理输出

针对搜索引擎和 AI 代理会读取的那部分站点内容的规则。它们的由来是：一次目录重构后，文档里仍留有指向已重定向路径的链接，Search Console 因此把这些重定向页面报告为“被 ‘noindex’ 标记排除”。移动页面、新增页面或修改页面模板时，请遵循本指南。

[English](seo.md)

## 站点 URL

- 生产域名是 `https://nyanpasu.org`，只在 `astro.config.ts` 中通过 `const site` 设置一次。
- 不要在组件或页面里硬编码域名。使用 `Astro.site`、`context.site` 或 `import.meta.env.SITE`。canonical URL、`hreflang` 备用链接、sitemap 与 Open Graph 标签都由它派生。

## 页面之间的链接

- 链接到页面当前的路径，并以斜杠结尾：`../proxy-chain/` 或 `/features/proxy-chain/`。GitHub Pages 对缺少斜杠的目录 URL 会返回 301。
- 不要链接到 `astro.config.ts` 中 `redirects` 表里出现的路径。这些页面是带 `noindex` 的重定向页，爬虫通过你的链接发现它们后会将其报告为被排除。
- 锚点必须与构建后页面中的标题 id 一致。标题里含 `<Badge>` 时，id 会以 `-` 结尾，例如 `#include-all-展开时机与节点过滤陷阱-`。请到 `dist/` 里确认 id，不要凭空猜测。
- `chains/<name>/readme*.md` 里的链接遵循同样的规则，中文 readme 中的链接要带 `/zh-cn/` 前缀。

## 移动或重命名页面

1. 在同一次改动中同时移动页面及其 `zh-cn` 对应页面。
2. 为旧路径添加 `redirects` 条目（两种语言都要），指向带结尾斜杠的新路径。保留旧条目：外部网站仍然链接着它们。
3. 把所有站内链接更新为新路径，不要依赖重定向。

`robots.txt` 不得禁止旧路径。爬虫抓取不到重定向页，就永远看不到那次重定向。

## 页面描述

每个文档页都要在 front matter 中设置 `description:`：一句话，英文约 160 个字符以内，中文约 80 个字符以内。它会成为 meta description 与 Open Graph 描述。

转换示例页面由 `chains/<name>/readme*.md` 生成，因此请在 readme 的 front matter 中设置 `description:`。参见[转换示例](chains.zh-cn.md#readme)。

## 独立页面

首页和下载页不经过 Starlight。它们渲染 `src/components/seo-head.astro`，由它输出标题、描述、canonical URL、`hreflang` 备用链接、Open Graph 与 Twitter 标签。首页还带有 schema.org 数据（`src/components/home/home-seo.astro`）。文档页的同类标签来自 Starlight、`astro.config.ts` 中的 `head` 列表以及 `src/route-data.ts`。

社交分享图是 `public/images/social-card.png`。banner 变更后，用 `node scripts/generate-social-card.mjs` 重新生成。

## AI 代理

构建会发布 `llms.txt`、`llms-full.txt` 与 `zh-cn/llms-full.txt`，并为每个文档页发布一份 Markdown 孪生页，地址是“页面 URL 去掉结尾斜杠后加 `.md`”。它们由 `src/lib/llm-docs.ts` 根据内容集合生成。

`src/lib/llm-markdown.ts` 负责把 MDX 转成纯 Markdown。文档页开始使用它不认识的组件时，请扩展转换器，并在 `scripts/llm-markdown.test.ts` 中补一个用例。未知组件会按文本原样保留。

## 验证

提交涉及页面、链接或模板的 PR 之前：

1. `pnpm test:llm`
2. `pnpm exec astro build`
3. `pnpm check:site`：读取 `dist/`，在 canonical 域名错误、缺少描述、链接指向重定向页、页面或锚点不存在、链接缺少结尾斜杠时失败；同时检查 `robots.txt`、sitemap、`llms.txt` 与 Markdown 孪生页。

CI 会执行同样的步骤。
