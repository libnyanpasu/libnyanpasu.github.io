---
title: "智能正则匹配策略组图标"
description: "可直接复制的转换：按名称、国旗 emoji 与地区代码为策略组自动匹配图标，并可隐藏辅助策略组。"
order: 8
---

通过模糊匹配中英文名称、缩写与国旗 Emoji（例如同时通配 `HK`、`Hong Kong`、`🇭🇰 香港节点`，或 `OpenAI`、`ChatGPT`、`Claude`、`AI 专线`），自动为不同命名风格的订阅挂载策略组图标，更换机场后无需重写规则。

匹配顺序按“具体服务组 → 地区分组 → 通用选择/测速/兜底组”依次执行，且仅在策略组尚未设置 `icon` 时写入（避免 `OpenAI 美国` 这类复合名称被后面的美国国旗覆盖）。如果需要隐藏底层中转辅助组，也可以在同一规则中合并 `hidden: true`。

`icon` 与 `hidden` 扩展字段依赖所选内核支持，应用前请参阅[内核选择与配置兼容性](/zh-cn/networking/cores-and-runtime/)。图标集来自 [Koolson/Qure](https://github.com/Koolson/Qure)，国旗图标来自 [HatScripts/circle-flags](https://github.com/HatScripts/circle-flags)。
