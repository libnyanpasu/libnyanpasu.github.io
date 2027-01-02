# AGENTS.md

This repository is the Nyanpasu documentation site (Astro + Starlight). The `chains/` directory holds copy-ready profile transforms that the site renders as tutorial examples.

## Mandatory Reading

Before changing repository content, read [docs/development/README.md](docs/development/README.md) and the guides it links. They are the single source of the detailed rules; this file routes to them and restates only the rules most often violated. Agents MUST follow them together with the instructions below.

## Core Rules

- Every declarative transform under `chains/<name>/` ships three script variants: `script.yaml` (YAML Overlay), `script.js` (JavaScript), and `script.lua` (Lua). Purely dynamic transforms that cannot be expressed declaratively in YAML Overlay ship `script.js` and `script.lua`. All variants shipped for an example must produce the same configuration. See [Chain examples](docs/development/chains.md).
- Every transform ships `readme.md` (English) and `readme.zh-cn.md` (Chinese). Commit the generated page stubs with the example.
- Stage explicit paths only; never `git add .`, `-A`, `--all`, or `*`.
- Commit subjects are imperative, at most 72 characters, without a trailing period. One commit does one example or one fix.
- Keep English and Chinese documents in sync: `X.md` and `X.zh-cn.md` change together, in the same commit.
- Follow the Linear/GitHub Docs style and the Chinese Copywriting Guidelines (`sparanoid/chinese-copywriting-guidelines`) for Simplified Chinese typography: keep prose concise and restrained, skip explaining common technical knowledge, offload supplementary concepts via cross-references or Markdown footnotes (`[^1]`), and follow CJK spacing, full-width punctuation, half-width numerals, and proper-noun casing rules. See [Documentation style](docs/development/style.md).
- Touch only what the request needs. Do not reformat or rewrite neighboring examples.
- Link pages by their current path with a trailing slash, never through a path listed in `redirects`, and give every docs page a `description`. See [Search and AI-agent output](docs/development/seo.md).

## Synchronization

`CLAUDE.md` imports this file, so both tools follow the same instructions. When a shared rule changes, update its guide under `docs/development/` in the same change, and update this file only if it restates that rule.
