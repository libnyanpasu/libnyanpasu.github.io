# 转换示例

转换示例是可直接复制使用的 profile 转换。每个示例位于 `chains/<name>/`，并渲染到教程页面 `src/content/docs/transform-examples/<name>.mdx`（及其 `zh-cn` 对应页面）。新增或修改示例时请遵循本指南。

[English](chains.md)

## 目录结构

```text
chains/<name>/
  readme.md          # 英文说明（必需）
  readme.zh-cn.md    # 中文说明（必需）
  script.yaml        # Merge 变体（YAML 覆写 DSL）
  script.js          # JavaScript 变体
  script.lua         # Lua 变体
```

- `<name>` 是小写、用连字符分隔的 slug，例如 `dns` 或 `mihomo-tailscale`。
- 教程页面的 stub 由构建时的内容同步生成。请与示例一同提交。

## 三种变体

每个转换都提供三种脚本变体，且三者必须生成相同的配置：

| 文件          | 标签名     | 形式                                                                                                                                                |
| ------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `script.yaml` | Merge      | 覆写 DSL，使用 `prepend-*`、`append-*`、`override__*`、`filter__*` 指令。参见 [代理链教程](../../src/content/docs/zh-cn/tutorial/proxy-chain.mdx)。 |
| `script.js`   | JavaScript | `export default function main(config) { ...; return config; }`                                                                                      |
| `script.lua`  | Lua        | 修改全局 `config` 表，并以 `return config` 结束。                                                                                                   |

规则：

- 每个变体都必须独立完整，不得依赖另一个变体或共享的辅助文件。
- 三者使用相同的键、值和规则顺序。规则顺序很重要：规则按从上到下的顺序匹配。
- 沿用现有示例的注释风格：用简短的中文或英文注释说明字段设置的原因，可选字段保持注释状态。
- 字段语义需在各格式间保持一致。YAML 的 `override__path` 在路径缺失时会记录警告并跳过，而 JavaScript 和 Lua 的赋值总是生效。若某个 YAML 指令可能被跳过，请在 readme 中说明，并确保 JavaScript 和 Lua 变体在目标配置下的行为一致。
- 不要添加超出示例用途的推测性选项。

### 多档示例

部分示例在 readme 中提供多个档位，例如 DNS 示例的简单、超全、超级安全。每个档位是位于各自 `##` 标题下的 fenced `yaml` 代码块，并附一行说明。`script.*` 文件实现第一档（简单），这也是教程页面默认应用的档位。请在 readme 中说明脚本文件实现的是哪一档。

## Readme

- 以 front matter 开头并设置 `title:`、`description:`，以及可选的数字 `order:`。描述是一句话，英文约 160 个字符以内、中文约 80 个字符以内，会成为页面的 meta description。`readme.md` 使用英文标题与描述，`readme.zh-cn.md` 使用中文标题与描述。
- 说明转换改变了什么、需要什么（例如支持某种代理类型的内核），并在相关处链接 [选择与切换内核](../../src/content/docs/zh-cn/tutorial/cores-and-compatibility.mdx)。
- 两份 readme 必须描述相同的档位和相同的脚本行为。

## 文档同步

- 英文与中文文档必须成对维护：`X.md` 与 `X.zh-cn.md`（`readme.md` 与 `readme.zh-cn.md` 同理）。
- 修改任一语言的内容时，必须在同一次改动中同步另一语言：章节、规则、代码块和命令都要一致，只有语言文字可以不同。
- `docs/development/` 下的指南也遵循此规则。

## 验证与提交

提交转换示例前，请检查以下全部事项：

1. readme 中每个 fenced `yaml` 代码块都能解析，且 `script.yaml` 能解析。
2. `script.js` 能通过 ES 模块语法检查，`script.lua` 能通过 `luac -p`。
3. 用同一份基础配置运行三种变体，比较生成的 `dns`（或其他被修改的部分），两者必须一致。
4. `pnpm check`、`pnpm lint`、`pnpm exec oxfmt --check chains` 和 `pnpm exec astro build` 全部通过。
5. 如果构建生成了 `project.inlang/cache`，将其删除。

提交遵循仓库的 git 规则：

- 只暂存明确的路径，然后检查 `git diff --cached --stat`。
- 每个示例一个提交，使用 `docs(chains): <祈使句摘要>`（例如 `docs(chains): add DNS configuration examples`）。主题不超过 72 个字符，结尾不加句号。
- 对未推送的提交做修正时，应合并到它所完成的那个提交中，而不是另做 fix-up 提交。

## 声明式 `defineTransform` 选项与统一 `ctx`

- **JavaScript（`script.js`）**：当示例包含可由用户调整的阈值、前缀、凭据或域名列表时，优先使用 `import { defineTransform } from "nyan:sdk"`，搭配标准 **JSON Schema（Draft 2020-12 子集）** `schema`、可选的 **JSON Forms `uiSchema`** 与单参数 `transform(ctx)`（`const { config, options, storage } = ctx; ...; return config;`）。
- **Lua（`script.lua`）**：读写并返回 `ctx.config`，需要按订阅覆写时通过 `ctx.storage.get("<key>", { scope = "profile" }) or ctx.storage.get("<key>") or <default>` 读取。
- **默认选项等价**：`schema.properties` 中的每个字段都必须设置与 `script.yaml` 和 `script.lua` 基准常量一致的 `default`，确保各变体在默认选项下生成完全一致的 Clash 配置。
