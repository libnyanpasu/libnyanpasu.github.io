# Search and AI-agent output

Rules for the parts of the site that search engines and AI agents read. They exist because a restructure once left links to redirected paths in the docs, and Search Console reported the redirect pages as "Excluded by 'noindex' tag". Follow this guide when you move pages, add pages, or change page templates.

[中文](seo.zh-cn.md)

## Site URL

- The production host is `https://nyanpasu.org`. It is set once, as `const site` in `astro.config.ts`.
- Never hardcode a host in a component or page. Use `Astro.site`, `context.site`, or `import.meta.env.SITE`. Canonical URLs, `hreflang` alternates, the sitemap, and Open Graph tags are all derived from it.

## Links between pages

- Link to the current path of a page and end it with a slash: `../proxy-chain/` or `/features/proxy-chain/`. GitHub Pages answers a directory URL without the slash with a 301.
- Never link to a path that appears in the `redirects` table in `astro.config.ts`. Those pages are `noindex` redirect stubs. Crawlers that find them through your link report them as excluded.
- Anchors must match the heading ids in the built page. A heading that contains a `<Badge>` ends with a `-` in its id, for example `#include-all-expansion-timing-and-node-filtering-traps-`. Check the id in `dist/` instead of guessing it.
- Links in `chains/<name>/readme*.md` follow the same rules, and `/zh-cn/...` links in the Chinese readme.

## Moving or renaming a page

1. Move the page, and its `zh-cn` twin, in the same change.
2. Add a `redirects` entry for the old path, for both locales, pointing at the new path with a trailing slash. Keep old entries: external sites still link to them.
3. Update every internal link to the new path. Do not rely on the redirect.

`robots.txt` must not disallow the old paths. A crawler that cannot fetch a redirect stub never sees the redirect.

## Page descriptions

Every docs page sets `description:` in its front matter: one sentence of about 160 characters or fewer (about 80 for Chinese). It becomes the meta description and the Open Graph description.

Transform example pages are generated from `chains/<name>/readme*.md`, so set `description:` in the readme front matter instead. See [Chain examples](chains.md#readme).

## Standalone pages

The home and download pages do not go through Starlight. They render `src/components/seo-head.astro`, which writes the title, description, canonical URL, `hreflang` alternates, Open Graph and Twitter tags. The home page also carries schema.org data (`src/components/home/home-seo.astro`). Docs pages get the same tags from Starlight, the `head` list in `astro.config.ts`, and `src/route-data.ts`.

The social card is `public/images/social-card.png`. Regenerate it with `node scripts/generate-social-card.mjs` after the banner changes.

## AI agents

The build publishes `llms.txt`, `llms-full.txt` and `zh-cn/llms-full.txt`, plus a Markdown twin of every docs page at `<page URL without the trailing slash>.md`. They are generated from the content collection by `src/lib/llm-docs.ts`.

`src/lib/llm-markdown.ts` turns MDX into plain Markdown. When a docs page starts using a component it does not know, extend the converter and add a case to `scripts/llm-markdown.test.ts`. Unknown components pass through as text.

## Verification

Before opening a pull request that touches pages, links or templates:

1. `pnpm test:llm`
2. `pnpm exec astro build`
3. `pnpm check:site`, which reads `dist/` and fails on a wrong canonical host, a missing description, a link to a redirect stub, a missing page or anchor, or a link without a trailing slash. It also checks `robots.txt`, the sitemap, `llms.txt`, and the Markdown twins.

CI runs the same steps.
