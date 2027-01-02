---
title: "接入 Loyalsoldier 远程规则集"
description: "可直接复制的转换：引入 Loyalsoldier 的远程 rule-providers，并把对应规则前置到订阅自带规则之前。"
order: 2
---

注入 [Loyalsoldier/clash-rules](https://github.com/Loyalsoldier/clash-rules) 远程 `rule-providers`，并通过 `prepend__rules` 前置于订阅原有规则与 `MATCH` 之前。

默认代理规则集走 `Proxies`，直连规则集走 `DIRECT`；IP 与 `GEOIP` 规则附带 `no-resolve` 避免提前触发本地 DNS 解析。若主策略组不叫 `Proxies`，替换为实际组名。

`rule-providers` 支持因内核而异，参见[多内核、控制通道与运行时字段治理](/zh-cn/networking/cores-and-runtime/)。

## 可选：Mihomo `.mrs` 二进制规则集

可将 `domain` 与 `ipcidr` 规则集切换为 [MetaCubeX/meta-rules-dat](https://github.com/MetaCubeX/meta-rules-dat/tree/meta/geo) 的 `.mrs` 编译格式以降低内存占用并加快加载：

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
