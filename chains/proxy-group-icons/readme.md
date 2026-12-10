---
title: "Smart Regex Proxy Group Icons"
description: "Copy-ready transform that attaches icons to proxy groups by matching names, flag emojis, and region codes, and can hide helper groups."
order: 8
---

Automatically attaches icons to proxy groups by fuzzy-matching English names, Chinese names, flag emojis, and standalone region codes (such as `HK`, `🇭🇰 香港节点`, `OpenAI / Claude`, or `自动选择`), so your icons keep working when you switch subscription providers.

Rules run from specific services to regional groups to general selectors, only setting `icon` when a group does not already have one (preventing a group like `OpenAI US` from having its service icon overwritten by a regional flag). You can also merge `hidden: true` on helper groups you want hidden from the Proxies view.

The `icon` and `hidden` fields depend on the selected core; see [Cores and configuration compatibility](/networking/cores-and-runtime/) before applying. Uses icons from [Koolson/Qure](https://github.com/Koolson/Qure) and flags from [HatScripts/circle-flags](https://github.com/HatScripts/circle-flags).
