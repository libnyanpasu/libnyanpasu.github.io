---
title: "链式代理：机场前置与静态住宅 IP"
description: "可直接复制的转换：借助 Mihomo 的 dialer-proxy，经中转策略组连接住宅或自建落地节点，构建两跳链式代理。"
order: 3
---

利用 Mihomo 的 [`dialer-proxy`](https://wiki.metacubex.one/config/proxies/dialer-proxy/) 字段构建双跳代理链（`本地设备 → 前置策略组 → 静态住宅 / 自建落地节点 → 目标服务`），订阅更新后落地节点保持有效。

将 `dialer-proxy` 绑定到独立的 `Chain-Transit` 策略组而非单个节点，可随时切换或测速前置跳点：

- `Residential-Exit`：静态住宅 SOCKS5（或 HTTP / Shadowsocks / VLESS / WireGuard）落地节点，通过 `dialer-proxy: "Chain-Transit"` 指定前置入口。
- `Residential-IP`：供分流规则引用的出口策略组（可回退至 `Proxies` 或 `DIRECT`）。
- `Chain-Transit`：指向订阅主分组 `Proxies` 的前置中转组。

需要支持 `dialer-proxy` 的内核（Mihomo 或 Mihomo Alpha），参见[多内核、控制通道与运行时字段治理](/zh-cn/networking/cores-and-runtime/)。

## 通过选项表单配置凭据

使用 JavaScript `defineTransform` 版本时，点击脚本卡片菜单中的 **配置选项**，直接填写 **落地服务器 IP/域名**、**端口**、**用户名**、**密码**（`format: "password"`，在界面与日志中遮罩脱敏）以及 **前置中转策略组名称**，无需手改代码。
