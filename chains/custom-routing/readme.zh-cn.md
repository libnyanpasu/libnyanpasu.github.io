---
title: "自定义分流：桌面进程、AI 专组与防 PCDN"
description: "可直接复制的转换：前置 AI 与广告拦截策略组，以及针对桌面应用、AI 平台、PCDN 屏蔽与局域网网段的高优先级分流规则。"
order: 1
---

在不改动原订阅的前提下，前置注入 `AI-Services` 与 `Ad-Block` 策略组，以及桌面进程（`PROCESS-NAME`）、AI 平台、PCDN 上传屏蔽与局域网直连规则，订阅更新后保持有效。

规则通过 `prepend__rules` 插入到订阅规则与末尾 `MATCH` 之前。若订阅主策略组不叫 `Proxies`（如 `节点选择`），将 `AI-Services` 中的 `Proxies` 替换为对应组名（或指向[链式代理：机场前置与静态住宅 IP](/zh-cn/transform-examples/dialer-proxy-chain/)）。

`PROCESS-NAME` 与 `expected-status` 依赖所选内核与 `find-process-mode`，参见[多内核、控制通道与运行时字段治理](/zh-cn/networking/cores-and-runtime/)。

## 可选：在 Mihomo 下拦截非中国大陆 UDP 443（QUIC）

跨境 UDP 拥塞时，可前置以下规则让浏览器回退至 TCP HTTP/2：

```yaml
prepend__rules:
  - AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((GEOIP,CN)))),REJECT
```
