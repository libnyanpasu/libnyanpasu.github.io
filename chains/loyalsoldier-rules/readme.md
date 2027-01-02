---
title: "Add Loyalsoldier Rule Sets"
description: "Copy-ready transform that adds Loyalsoldier's remote rule-providers and prepends their rules ahead of your subscription's own rules."
order: 2
---

Adds [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules) `rule-providers` and prepends their rules ahead of subscription rules (`prepend__rules`) so `MATCH` does not shadow them.

Proxied rule sets target `Proxies` and direct sets target `DIRECT`. IP and `GEOIP` rules include `no-resolve` to avoid premature local DNS lookups. Replace `Proxies` if your main group has another name.

`rule-providers` support varies by core; see [Cores, Control Channel, and Runtime Fields](/networking/cores-and-runtime/).

## Optional: Mihomo binary `.mrs` rule sets

Switch `domain` and `ipcidr` providers to compiled `.mrs` files from [MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo) for lower memory usage and faster loading:

```yaml
rule-providers:
  gfw:
    type: http
    behavior: domain
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geosite/gfw.mrs"
    path: ./ruleset/gfw.mrs
    interval: 86400
  cncidr:
    type: http
    behavior: ipcidr
    format: mrs
    url: "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/geoip/cn.mrs"
    path: ./ruleset/cncidr.mrs
    interval: 86400
```
