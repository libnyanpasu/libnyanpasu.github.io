---
title: "智能正则匹配策略组图标"
description: "可直接复制的转换：按名称、国旗 emoji 与地区代码为策略组自动匹配图标，并可隐藏辅助策略组。"
order: 8
---

按中英文名称、地区缩写与国旗 Emoji（如 `HK`、`Hong Kong`、`🇭🇰 香港节点`、`OpenAI`、`ChatGPT`、`Claude`）为策略组自动匹配图标，更换订阅后无需重写规则。

规则按“具体服务 → 地区分组 → 通用策略组”顺序执行，仅在 `icon` 为空时写入（避免 `OpenAI 美国` 被国旗图标覆盖）。底层辅助组可合并 `hidden: true` 在 **代理** 页中隐藏。

`icon` 与 `hidden` 依赖所选内核，参见[多内核、控制通道与运行时字段治理](/zh-cn/networking/cores-and-runtime/)。图标来自 [Koolson/Qure](https://github.com/Koolson/Qure) 与 [HatScripts/circle-flags](https://github.com/HatScripts/circle-flags)。
