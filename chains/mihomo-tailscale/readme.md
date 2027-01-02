---
title: "Add Mihomo Native Tailscale"
description: "Copy-ready transform that adds a native Mihomo Tailscale node, a selector group, Tailnet routing rules, and MagicDNS resolution."
order: 7
---

Adds a native Mihomo [`tailscale`](https://wiki.metacubex.one/en/config/proxies/tailscale/) node, a `Home-Tailscale` selector group, prepended routing rules (`prepend__rules`) for your Tailnet (`100.64.0.0/10`, `fd7a:115c:a1e0::/48`, `*.ts.net`) and optional home LAN subnet, plus MagicDNS resolution via `100.100.100.100#Tailscale`.

Notes before applying:

- Requires a core supporting native `tailscale` outbounds (Mihomo or Mihomo Alpha); see [Cores, Control Channel, and Runtime Fields](/networking/cores-and-runtime/).
- Allow `dns` in **Clash Field Filter** and turn off Nyanpasu's built-in **DNS Settings** override so the `+.ts.net` `nameserver-policy` entry takes effect (see [Pipeline Precedence and Debugging](/features/pipeline-and-debugging/)).
- If you enable `accept-routes: true` with a home LAN CIDR (such as `192.168.1.0/24`), ensure it does not overlap with your current local subnet. For `auth-key` and login URLs in core logs, see the [Mihomo Tailscale docs](https://wiki.metacubex.one/en/config/proxies/tailscale/).
