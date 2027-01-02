---
title: "节点清洗、高倍率剔除与自动地区分组"
description: "可直接复制的 JavaScript 与 Lua 转换：剔除提示节点与高倍率节点，并自动生成各地区自动选择组。"
order: 4
---

自动清理订阅中的杂项信息节点、防止高倍率节点在后台自动测速组偷跑流量，并按可用节点动态生成分地区自动选优组：

1. **剔除无效信息假节点**：从顶层 `proxies` 中移除包含 `剩余流量`、`套餐到期`、`官网`、`重置` 等字样的提示条目，并同步清理已有 `proxy-groups` 中的失效引用。
2. **自动测速组剔除高倍率节点**：默认将超过 `1.5x`（识别 `2x`、`5X`、`×3`、`2倍率` 等常见命名）的节点从所有 `url-test`、`fallback` 与 `load-balance` 策略组中移出；若策略组启用了 `include-all`，还会自动补上 `exclude-filter` 正则（原理详见[管线优先级与排障指南](/zh-cn/features/pipeline-and-debugging/#内置兼容脚本与-include-all-展开时机-)）。
3. **按需生成地区自动测速与故障转移组**：扫描低倍率节点，仅为实际存在节点的地区创建 `Auto-HK`、`Auto-TW`、`Auto-JP`、`Auto-SG`、`Auto-US`（绝不生成空组报错），汇总至 `Auto-Fallback` 故障转移组，并自动挂入 `Proxies` 主选择组。

由于需要跨字段扫描 `proxies` 动态构建 `proxy-groups`，本示例提供 **JavaScript** 与 **Lua** 两种等价实现。其中 `include-all` 组的 `exclude-filter` 字段需所选内核支持（如 Mihomo），请参阅[内核选择与配置兼容性](/zh-cn/networking/cores-and-runtime/)。

## 可视化调整倍率上限与测速周期

使用 JavaScript `defineTransform` 版本时，直接点击脚本卡片上的 **配置选项（Configure Options）**，即可在 JSON Schema 图形表单中调整 **自动测速组最高倍率**、**测速间隔** 与 **测速 URL**（独立保存在 `profiles.yaml` 中，远程脚本更新不会覆盖）。如需针对个别订阅单独放宽或收紧倍率上限，也可通过 **管理脚本存储** 在 `profile` 配置作用域下写入 `"max_multiplier"`（JavaScript 与 Lua 版本均支持）。
