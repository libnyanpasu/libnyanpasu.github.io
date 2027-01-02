---
title: "节点清洗、高倍率剔除与自动地区分组"
description: "可直接复制的 JavaScript 与 Lua 转换：剔除提示节点与高倍率节点，并自动生成各地区自动选择组。"
order: 4
---

清理订阅中的提示节点，将高倍率节点排除出自动测速组，并按可用节点生成地区自动选择组：

1. **剔除提示节点**：从 `proxies` 中移除含 `剩余流量`、`套餐到期`、`官网`、`重置` 等字样的条目，并清理已有 `proxy-groups` 中的失效引用。
2. **排除高倍率节点**：默认将超过 `1.5x`（匹配 `2x`、`5X`、`×3`、`2倍率` 等）的节点移出 `url-test`、`fallback`、`load-balance` 策略组；使用 `include-all` 的策略组会自动补充 `exclude-filter`（参见[管线优先级与排障指南](/zh-cn/features/pipeline-and-debugging/#内置兼容脚本与-include-all-展开时机-)）。
3. **按需生成地区自动测速组**：仅为存在低倍率节点的地区创建 `Auto-HK`、`Auto-TW`、`Auto-JP`、`Auto-SG`、`Auto-US`，汇总至 `Auto-Fallback` 并加入 `Proxies`（存在时）。

提供 **JavaScript** 与 **Lua** 实现。`include-all` 组的 `exclude-filter` 需要内核支持（如 Mihomo），参见[多内核、控制通道与运行时字段治理](/zh-cn/networking/cores-and-runtime/)。

## 配置倍率上限与测速周期

使用 JavaScript `defineTransform` 版本时，点击卡片上的 **配置选项** 调整 **自动测速组最高倍率**、**测速间隔** 与 **测速 URL**（保存在 `profiles.yaml`）。JavaScript 与 Lua 均支持通过 **管理脚本存储**（`profile` 作用域）写入 `"max_multiplier"` 按订阅覆盖。
