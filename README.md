<p align="center">
  <img src="https://nyanpasu.org/images/banner/nyanpasu_banner.png" alt="Clash Nyanpasu" />
</p>

<h1 align="center">Nyanpasu Documentation</h1>

<p align="center">
  Official website, documentation, and profile transform examples for Clash Nyanpasu.
</p>

<p align="center">
  <a href="https://nyanpasu.org">Documentation</a> ·
  <a href="https://nyanpasu.org/zh-cn/">中文文档</a> ·
  <a href="https://github.com/libnyanpasu/clash-nyanpasu">Clash Nyanpasu</a> ·
  <a href="chains/">Transform Examples</a> ·
  <a href="docs/development/README.md">Development Guides</a> ·
  <a href="https://github.com/libnyanpasu/libnyanpasu.github.io/issues">Issues</a>
</p>

Source repository for [nyanpasu.org](https://nyanpasu.org), built with [Astro](https://astro.build) and [Starlight](https://starlight.astro.build). It publishes the bilingual (English and Simplified Chinese) documentation, download page, and copy-ready profile transform tutorials for [Clash Nyanpasu](https://github.com/libnyanpasu/clash-nyanpasu).

## Repository layout

- `src/content/docs/` — Bilingual documentation pages (`en` at root, `zh-cn/` for Simplified Chinese).
- `chains/` — Copy-ready profile transform examples (`script.yaml`, `script.js`, `script.lua`) with paired `readme.md` and `readme.zh-cn.md`.
- `docs/development/` — Writing style, Chinese typography, chain authoring, and SEO standards ([index](docs/development/README.md) · [中文](docs/development/README.zh-cn.md)).
- `scripts/` — Release metadata sync, README badge generation, Markdown mirror, and site output verification.
- `messages/` — UI strings compiled by Paraglide.

## Development

Requires Node.js `>=26` and `pnpm@12.30.1`.

```bash
pnpm install
pnpm dev
```

### Common checks

```bash
pnpm check          # Astro sync, Paraglide compile, and TypeScript check
pnpm lint           # Oxlint
pnpm fmt:check      # Oxfmt formatting check
pnpm build          # Sync release metadata, build site, and generate README badges
pnpm check:site     # Validate built pages, links, and redirects
```

## Contributing

Read the [Development Guides](docs/development/README.md) ([中文](docs/development/README.zh-cn.md)) before opening a pull request:

- **Prose & typography:** Follow [Documentation style](docs/development/style.md) ([中文](docs/development/style.zh-cn.md))—concise Linear/GitHub Docs tone, English/Chinese parity in the same commit, and [Chinese Copywriting Guidelines](https://github.com/sparanoid/chinese-copywriting-guidelines) for Simplified Chinese.
- **Chain examples:** Follow [Chain examples](docs/development/chains.md) ([中文](docs/development/chains.zh-cn.md)).
- **Links & metadata:** Follow [Search and AI-agent output](docs/development/seo.md) ([中文](docs/development/seo.zh-cn.md)).

## License

[MIT](package.json)
