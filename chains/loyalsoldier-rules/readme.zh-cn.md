---
title: "接入 Loyalsoldier 远程规则集"
description: "可直接复制的转换：引入 Loyalsoldier 的远程 rule-providers，并把对应规则前置到订阅自带规则之前。"
order: 2
---

注入 [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules) 远程规则集（`rule-providers`），并通过 `prepend__rules` 将分流规则前置到订阅原有规则之前，避免因落入订阅末尾 `MATCH` 兜底规则之后而失效。

默认所有代理规则集走 `Proxies`，直连规则集走 `DIRECT`；IP 段与 `GEOIP` 规则均附带 `no-resolve`，防止匹配域名流量时触发多余的本地 DNS 解析导致泄露。若你的订阅主策略组不叫 `Proxies`（如叫 `节点选择`），请将 `Proxies` 替换为实际策略组名。

`rule-providers` 的格式与行为支持因内核而异，应用前请参阅[内核选择与配置兼容性](/zh-cn/networking/cores-and-runtime/)。

## 可选：Mihomo 高性能 `.mrs` 二进制规则集

在 Mihomo 与 Mihomo Alpha 内核下，可将 `domain` 与 `ipcidr` 类型的规则集切换为 [MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo) 提供的 `.mrs` 编译格式，显著降低内存占用并加快加载速度：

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
