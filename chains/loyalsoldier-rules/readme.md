---
title: "Add Loyalsoldier Rule Sets"
description: "Copy-ready transform that adds Loyalsoldier's remote rule-providers and prepends their rules ahead of your subscription's own rules."
order: 2
---

Adds the [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules) remote `rule-providers` and prepends their routing rules ahead of your subscription's existing rules (`prepend__rules`), preventing your subscription's final `MATCH` rule from shadowing them.

By default, proxied rule sets route through `Proxies` and direct rule sets route through `DIRECT`. IP and `GEOIP` rules include `no-resolve` so domain requests do not trigger premature local DNS resolution. If your subscription names its main proxy group differently (for example, `Proxy` or `节点选择`), replace `Proxies` accordingly.

`rule-providers` support varies by core; see [Cores and configuration compatibility](/networking/cores-and-runtime/) before applying.

## Optional: Mihomo Binary `.mrs` Rule Sets

On Mihomo and Mihomo Alpha, you can switch `domain` and `ipcidr` providers to the compiled `.mrs` binary format from [MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo) for lower memory usage and faster startup:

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
