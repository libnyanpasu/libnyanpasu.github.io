# Development standards

These are the current rules for human contributors and coding agents. Read them before changing repository content. They are the single source of the detailed rules; [`AGENTS.md`](../../AGENTS.md) routes to these guides and restates only the most frequently violated rules.

## Choose a guide

| When you are working on                                             | Read                                                 |
| ------------------------------------------------------------------- | ---------------------------------------------------- |
| Documentation prose, tone, Chinese typography, links, and footnotes | [Documentation style](style.md)                      |
| Chain examples under `chains/` and their tutorial pages             | [Chain examples](chains.md)                          |
| Commits and verification for content changes                        | [Chain examples](chains.md#verification-and-commits) |
| Links, redirects, page descriptions, crawler files                  | [Search and AI-agent output](seo.md)                 |

## Maintaining these rules

Update the relevant guide when changing a shared rule, and update `AGENTS.md` in the same change only if it restates that rule. `CLAUDE.md` imports `AGENTS.md`, so the same instructions apply to Claude.

English and Chinese documents are kept in sync as `X.md` and `X.zh-cn.md` pairs. When changing one, update the other in the same change.

[中文](README.zh-cn.md)
