---
title: "多订阅节点加前缀与重名去重"
description: "可直接复制的成员专属转换：为节点名添加前缀并去重，避免组合配置中多个订阅的节点重名冲突。"
order: 5
---

专为 Clash Nyanpasu 2.0 [组合配置（Composition）](/zh-cn/features/profiles-and-subscriptions/#使用组合配置合并多个订阅-)设计的**成员专属转换**模板。

合并多家机场订阅时，不同服务商往往都有叫 `香港 01` 或 `HK 01` 的同名节点，直接合并会导致节点名冲突。为每个成员订阅分别挂载一份此转换（按需将 `PREFIX` 改为 `"[主力] "` 或 `"[备用] "`）：

1. 为 `proxies` 中的所有节点统一加上 `PREFIX` 前缀（已带该前缀的节点不会重复添加）。
2. 若同一份订阅内部本身存在重名节点，自动追加 `#2`、`#3` 序号去重。
3. 同步更新该订阅内部 `proxy-groups` 与 `dialer-proxy` 中的节点引用，保证该订阅单独激活启用时也不会出现断链报错。

由于需要在 `proxies` 与 `proxy-groups` 之间建立动态重命名映射表，本示例提供 **JavaScript** 与 **Lua** 两种等价实现，适用于所有受支持内核。

## 免改代码自定义节点前缀

- **可视化配置选项（`defineTransform` JSON Schema）**：使用 JavaScript 版本时，直接点击脚本卡片菜单中的 **配置选项（Configure Options）** 即可修改默认前缀（默认值为 `[Primary] `，独立保存在 `profiles.yaml` 中）。
- **单脚本服务多订阅（`ctx.storage` 配置作用域）**：若希望用**同一条**转换脚本为组合配置中的多个成员订阅分别打上不同标签，点击 **管理脚本存储** 切换到 **配置作用域（Profile Scope）**，为对应订阅写入键 `"prefix"`（如 `"[备用] "`）。JavaScript 与 Lua 版本均优先读取 `profile` 作用域下的 `"prefix"`，未设置时自动回退到默认前缀。
