---
title: "接入 Mihomo 原生 Tailscale 与内网路由"
description: "可直接复制的转换：添加 Mihomo 原生 Tailscale 节点、选择组、Tailnet 分流规则与 MagicDNS 解析。"
order: 7
---

添加 Mihomo 原生 [`tailscale`](https://wiki.metacubex.one/config/proxies/tailscale/) 节点、`Home-Tailscale` 策略组、通过 `prepend__rules` 前置的 Tailnet 网段（`100.64.0.0/10`、`fd7a:115c:a1e0::/48`、`*.ts.net`）及可选家庭局域网子网规则，并通过 `100.100.100.100#Tailscale` 解析 MagicDNS 域名。

应用前请留意：

- 需要所选内核支持原生 `tailscale` 代理类型（Mihomo 或 Mihomo Alpha），请参阅[内核选择与配置兼容性](/zh-cn/networking/cores-and-runtime/)。
- 若需让 `+.ts.net` 的 `nameserver-policy` 生效，请确认在 **Clash 字段过滤** 中允许了 `dns`，且未开启应用内置的 **DNS 设置** 整体覆写（详见[管线优先级与排障指南](/zh-cn/features/pipeline-and-debugging/)）。
- 若取消注释开启 `accept-routes: true` 并转发家庭内网网段（例如 `192.168.1.0/24`），请确保该网段与你当前电脑所处局域网的网段不重叠，以免造成本地网关路由环路。关于 `auth-key` 与首次启动日志中的交互式登录链接，请参阅 [Mihomo Tailscale 文档](https://wiki.metacubex.one/config/proxies/tailscale/)。
