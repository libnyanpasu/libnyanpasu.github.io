---
title: "Smart Regex Proxy Group Icons"
description: "Copy-ready transform that attaches icons to proxy groups by matching names, flag emojis, and region codes, and can hide helper groups."
order: 8
---

Attaches icons to proxy groups by matching English/Chinese names, flag emojis, and region codes (such as `HK`, `🇭🇰 香港节点`, `OpenAI / Claude`, or `自动选择`), keeping icons intact when switching subscriptions.

Rules evaluate from specific services to regional groups to general selectors and set `icon` only when absent, so composite names like `OpenAI US` keep their service icon. Helper groups can also merge `hidden: true` to hide them in **Proxies**.

`icon` and `hidden` support varies by core; see [Cores, Control Channel, and Runtime Fields](/networking/cores-and-runtime/). Icons come from [Koolson/Qure](https://github.com/Koolson/Qure) and [HatScripts/circle-flags](https://github.com/HatScripts/circle-flags).
