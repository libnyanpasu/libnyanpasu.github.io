---
title: "接入 Mihomo 原生 Tailscale 与内网路由"
description: "可直接复制的转换：添加 Mihomo 原生 Tailscale 节点、选择组、Tailnet 分流规则与 MagicDNS 解析。"
order: 7
---

添加 Mihomo 原生 [`tailscale`](https://wiki.metacubex.one/config/proxies/tailscale/) 节点、`Home-Tailscale` 策略组、通过 `prepend__rules` 前置的 Tailnet 网段（`100.64.0.0/10`、`fd7a:115c:a1e0::/48`、`*.ts.net`）及可选家庭局域网子网规则，并通过 `100.100.100.100#Tailscale` 解析 MagicDNS 域名。

应用前说明：

- 需要支持原生 `tailscale` 出站的内核（Mihomo 或 Mihomo Alpha），参见[多内核、控制通道与运行时字段治理](/zh-cn/networking/cores-and-runtime/)。
- 让 `+.ts.net` 的 `nameserver-policy` 生效需在 **Clash 字段过滤** 中放行 `dns` 并关闭内置 **DNS 设置** 覆写（参见[管线优先级与排障指南](/zh-cn/features/pipeline-and-debugging/)）。
- 启用 `accept-routes: true` 与家庭内网 CIDR（如 `192.168.1.0/24`）时，确保该网段与当前局域网不重叠。关于 `auth-key` 与内核日志中的登录链接，参见 [Mihomo Tailscale 文档](https://wiki.metacubex.one/config/proxies/tailscale/)。
