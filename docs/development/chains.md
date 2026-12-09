# Chain examples

Chain examples are copy-ready profile transforms. Each one lives in `chains/<name>/` and is rendered on the tutorial page `src/content/docs/tutorial/chains/<name>.mdx` (and its `zh-cn` twin). Follow this guide when adding or changing an example.

## Directory layout

```text
chains/<name>/
  readme.md          # English description (required)
  readme.zh-cn.md    # Chinese description (required)
  script.yaml        # Merge variant (YAML overlay DSL)
  script.js          # JavaScript variant
  script.lua         # Lua variant
```

- `<name>` is a lowercase, hyphenated slug, such as `dns` or `mihomo-tailscale`.
- The tutorial page stubs are generated during the build's content sync. Commit them with the example.

## Three variants

Every transform ships three script variants, and all three must produce the same configuration:

| File          | Tab label  | Shape                                                                                                                                                             |
| ------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `script.yaml` | Merge      | Overlay DSL with `prepend-*`, `append-*`, `override__*`, `filter__*` directives. See the [proxy chain tutorial](../../src/content/docs/tutorial/proxy-chain.mdx). |
| `script.js`   | JavaScript | `export default function main(config) { ...; return config; }`                                                                                                    |
| `script.lua`  | Lua        | Mutates the global `config` table and ends with `return config`.                                                                                                  |

Rules:

- Each variant is complete on its own. Do not rely on another variant or a shared helper file.
- Use the same keys, values, and rule order in all three. Rule order matters: rules are matched top to bottom.
- Keep the comment style of the existing examples: short Chinese or English notes that explain why a field is set, with optional fields commented out.
- Match a field's semantics across formats. A YAML `override__path` skips with a warning when the path is missing, but JavaScript and Lua assignments always apply. If a YAML directive can be skipped, say so in the readme and keep the JavaScript and Lua variants' behavior the same for the intended profile.
- Do not add speculative options beyond the example's purpose.

### Multi-tier examples

Some examples offer several tiers in the readme, such as the DNS example's Simple, Full, and Secure. Each tier is a fenced `yaml` block under its own `##` heading, with a one-line description. The `script.*` files implement the first tier (Simple), which is the one the tutorial page applies by default. Say in the readme which tier the script files implement.

## Readme

- Start with front matter that sets `title:`. Use the English title in `readme.md` and the Chinese title in `readme.zh-cn.md`.
- Explain what the transform changes, what it requires (for example, a core that supports a given proxy type), and link [Choose and manage a core](../../src/content/docs/tutorial/cores-and-compatibility.mdx) where relevant.
- Both readmes must describe the same tiers and the same script behavior.

## Verification and commits

Before committing a chain example, check all of the following:

1. Every fenced `yaml` block in the readmes parses, and `script.yaml` parses.
2. `script.js` passes a syntax check as an ES module, and `script.lua` passes `luac -p`.
3. Run the three variants against the same base configuration and compare the resulting `dns` (or other changed) sections. They must match.
4. `pnpm check`, `pnpm lint`, `pnpm exec oxfmt --check chains`, and `pnpm exec astro build` pass.
5. Remove the generated `project.inlang/cache` directory if the build created it.

Commit following the repository's git rules:

- Stage explicit paths only, then check `git diff --cached --stat`.
- One example per commit, using `docs(chains): <imperative summary>` (for example, `docs(chains): add DNS configuration examples`). Keep the subject at 72 characters or fewer, with no trailing period.
- Fold a correction into the unpushed commit it completes instead of making a fix-up commit.
