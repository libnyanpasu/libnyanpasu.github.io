# Chain examples

Chain examples are copy-ready profile transforms. Each one lives in `chains/<name>/` and is rendered on the tutorial page `src/content/docs/transform-examples/<name>.mdx` (and its `zh-cn` twin). Follow this guide when adding or changing an example.

[中文](chains.zh-cn.md)

## Directory layout

```text
chains/<name>/
  readme.md          # English description (required)
  readme.zh-cn.md    # Chinese description (required)
  script.yaml        # YAML Overlay variant (required when declaratively expressible)
  script.js          # JavaScript variant (required)
  script.lua         # Lua variant (required)
```

- `<name>` is a lowercase, hyphenated slug, such as `dns` or `mihomo-tailscale`.
- Optional `order:` in `readme.md` front matter sets `sidebar.order` on the generated tutorial page stubs.
- The tutorial page stubs are generated during the build's content sync. Commit them with the example.

## Script variants

Declarative transforms ship all three variants (`script.yaml`, `script.js`, and `script.lua`). Transforms that require cross-field procedural logic (such as scanning `proxies` to dynamically build regional `proxy-groups` and prune dead `rules` references) may omit `script.yaml` and ship `script.js` + `script.lua`. All shipped variants for an example must produce the same configuration:

| File          | Tab label    | Shape                                                                                                                                                              |
| ------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `script.yaml` | YAML Overlay | Overlay DSL with `prepend__*`, `append__*`, `override__*`, `filter__*` directives. See [Transform Engines](../../src/content/docs/features/transform-engines.mdx). |
| `script.js`   | JavaScript   | `export default function main(config) { ...; return config; }`                                                                                                     |
| `script.lua`  | Lua          | Mutates the global `config` table and ends with `return config`.                                                                                                   |

Rules:

- Each variant is complete on its own. Do not rely on another variant or a shared helper file.
- Use the same keys, values, and rule order across all shipped variants. Rule order matters: rules are matched top to bottom.
- Keep the comment style of the existing examples: short Chinese or English notes that explain why a field is set, with optional fields commented out.
- Match a field's semantics across formats. A YAML `override__path` skips with a warning when the path is missing, whereas bare mapping keys merge/create and JavaScript/Lua assignments always apply. If a YAML directive can be skipped, say so in the readme and keep the JavaScript and Lua variants' behavior aligned for the intended profile.
- Do not add speculative options beyond the example's purpose.

### Multi-tier examples

Some examples offer several tiers in the readme, such as the DNS example's Simple, Full, and Secure. Each tier is a fenced `yaml` block under its own `##` heading, with a one-line description. The `script.*` files implement the first tier (Simple), which is the one the tutorial page applies by default. Say in the readme which tier the script files implement.

## Readme

- Start with front matter that sets `title:`, `description:`, and an optional numeric `order:`. The description is one sentence of about 160 characters or fewer (about 80 for Chinese) and becomes the page's meta description. Use the English title and description in `readme.md` and the Chinese ones in `readme.zh-cn.md`.
- Explain what the transform changes, what it requires (for example, a core that supports a given proxy type), and link [Choose and manage a core](../../src/content/docs/networking/cores-and-runtime.mdx) where relevant.
- Both readmes must describe the same tiers and the same script behavior.

## Docs sync

- English and Chinese documents are kept as pairs: `X.md` and `X.zh-cn.md` (the same rule applies to `readme.md` and `readme.zh-cn.md`).
- When changing either language, update the other in the same change. Sections, rules, code blocks, and commands must match; only the prose may differ.
- The guides under `docs/development/` follow this rule too.

## Verification and commits

Before committing a chain example, check all of the following:

1. Every fenced `yaml` block in the readmes parses, and `script.yaml` (when present) parses.
2. `script.js` passes a syntax check as an ES module, and `script.lua` passes `luac -p`.
3. Run all shipped variants against the same base configuration and compare the resulting changed sections. They must match.
4. `pnpm check`, `pnpm lint`, `pnpm exec oxfmt --check chains`, and `pnpm exec astro build` pass.
5. Remove the generated `project.inlang/cache` directory if the build created it.

Commit following the repository's git rules:

- Stage explicit paths only, then check `git diff --cached --stat`.
- One example per commit, using `docs(chains): <imperative summary>` (for example, `docs(chains): add DNS configuration examples`). Keep the subject at 72 characters or fewer, with no trailing period.
- Fold a correction into the unpushed commit it completes instead of making a fix-up commit.

## Declarative `defineTransform` Options and Unified `ctx`

- **JavaScript (`script.js`)**: When a recipe has user-tunable thresholds, prefixes, credentials, or domain lists, prefer `import { defineTransform } from "nyan:sdk"` with a standard **JSON Schema (Draft 2020-12 subset)** `schema`, optional **JSON Forms `uiSchema`**, and single-parameter `transform(ctx)` (`const { config, options, storage } = ctx; ...; return config;`).
- **Lua (`script.lua`)**: Read and return `ctx.config`, and allow optional overrides via `ctx.storage.get("<key>", { scope = "profile" }) or ctx.storage.get("<key>") or <default>`.
- **Default-option equivalence**: Every property in `schema.properties` **must** set a `default` matching the baseline constants used by `merge.yaml` / `script.yaml` and `script.lua`, so running all variants with default options produces identical Clash configurations.
