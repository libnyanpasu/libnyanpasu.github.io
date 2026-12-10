---
title: "自定义分流：桌面进程、AI 专组与防 PCDN"
description: "可直接复制的转换：前置 AI 与广告拦截策略组，以及针对桌面应用、AI 平台、PCDN 屏蔽与局域网网段的高优先级分流规则。"
order: 1
---

在不改动原订阅文件的前提下，前置注入 `AI-Services`（AI 服务专组）与 `Ad-Block`（拦截开关组），并按优先级写入桌面应用进程分流（`PROCESS-NAME`）、AI 平台分流、屏蔽视频客户端后台 PCDN 上传以及局域网直连规则，订阅自动更新后依然保留。

所有规则均通过 `prepend__rules` 插入到订阅原有规则**最前面**，避免落入订阅末尾 `MATCH` 兜底规则之后失效。若你的订阅主策略组不叫 `Proxies`（例如叫 `节点选择`），请将下方 `AI-Services` 中的 `Proxies` 替换为对应组名（或指向[链式代理住宅 IP 出口](/zh-cn/transform-examples/dialer-proxy-chain/)）。

`PROCESS-NAME` 进程匹配与 `expected-status` 状态码检测依赖所选内核及进程匹配模式（`find-process-mode`），应用前请参阅[内核选择与配置兼容性](/zh-cn/networking/cores-and-runtime/)。

## 可选：在 Mihomo 下禁用境外 QUIC（UDP 443）

当运营商对境外 UDP 限速导致 YouTube 或 Google 加载卡顿时，可在 Mihomo 内核下前置一条复合规则拦截非中国大陆的 `UDP 443` 流量，让浏览器平滑回退到 TCP HTTP/2：

```yaml
prepend__rules:
  - AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((GEOIP,CN)))),REJECT
```
