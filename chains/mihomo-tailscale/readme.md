---
title: "Add Mihomo Native Tailscale"
description: "Copy-ready transform that adds a native Mihomo Tailscale node, a selector group, Tailnet routing rules, and MagicDNS resolution."
order: 7
---

Adds a native Mihomo [`tailscale`](https://wiki.metacubex.one/en/config/proxies/tailscale/) node, a `Home-Tailscale` selector group, prepended routing rules (`prepend__rules`) for your Tailnet (`100.64.0.0/10`, `fd7a:115c:a1e0::/48`, `*.ts.net`) and optional home LAN subnet, plus MagicDNS resolution via `100.100.100.100#Tailscale`.

Notes before applying:

- Requires a core that supports the native `tailscale` outbound (Mihomo or Mihomo Alpha); see [Cores and configuration compatibility](/networking/cores-and-runtime/).
- Make sure `dns` is allowed in **Clash Field Filter** and Nyanpasu's built-in **DNS Settings** override is turned off if you want the `nameserver-policy` entry for `+.ts.net` to take effect (see [Pipeline Precedence and Debugging](/features/pipeline-and-debugging/)).
- If you uncomment `accept-routes: true` and a home LAN CIDR (such as `192.168.1.0/24`), ensure that subnet does not overlap with the local Wi-Fi or Ethernet subnet you are currently connected to. For `auth-key` and interactive sign-in URLs in core logs, see the [Mihomo Tailscale documentation](https://wiki.metacubex.one/en/config/proxies/tailscale/).
