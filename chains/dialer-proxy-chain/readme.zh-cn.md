---
title: "链式代理：机场前置与静态住宅 IP"
description: "可直接复制的转换：借助 Mihomo 的 dialer-proxy，经中转策略组连接住宅或自建落地节点，构建两跳链式代理。"
order: 3
---

利用 Mihomo 的 [`dialer-proxy`](https://wiki.metacubex.one/config/proxies/dialer-proxy/) 字段构建双跳代理链（`本地设备 → 机场前置节点 → 静态住宅 IP / 自建落地服务器 → 目标服务`），解决国内无法直连海外静态住宅 IP 或需要固定纯净出口 IP 访问 AI 平台与跨境业务的需求，且订阅刷新后落地节点不会丢失。

为了避免把 `dialer-proxy` 写死在某个一旦掉线或改名就会导致整条链路断网的单个机场节点上，此示例将前置跳点绑定到独立的 `Chain-Transit` 策略组：

- `Residential-Exit`：你的静态住宅 Socks5（或 HTTP / SS / VLESS / WireGuard）落地节点，通过 `dialer-proxy: "Chain-Transit"` 指定前置入口。
- `Residential-IP`：供分流规则引用的出口策略组（需要时可随时切回普通 `Proxies` 或 `DIRECT`）。
- `Chain-Transit`：负责中转流量的前置入口组（默认复用订阅主分组 `Proxies`，你也可以把延迟最低的港/日/美专线分组放进来）。

需要所选内核支持 `dialer-proxy`（Mihomo 或 Mihomo Alpha），应用前请参阅[内核选择与配置兼容性](/zh-cn/networking/cores-and-runtime/)。

## 通过图形表单与脱敏密码框配置落地节点

选用 JavaScript `defineTransform` 版本后，直接点击转换脚本卡片菜单中的 **配置选项（Configure Options）**，即可在分组表单中填写 **落地服务器 IP/域名**、**端口**、**用户名**、带遮罩与日志自动脱敏保护的 **密码（`format: "password"`）** 以及 **前置中转策略组名称**，无需每次手动改写代码或 YAML。
