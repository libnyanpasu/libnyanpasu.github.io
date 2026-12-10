---
title: "Proxy Chaining with Residential IP"
description: "Copy-ready transform that builds a two-hop proxy chain through a transit group to a residential or self-hosted exit using Mihomo's dialer-proxy."
order: 3
---

Builds a two-hop proxy chain (`Local Device → Subscription Transit Group → Static Residential IP / Self-Hosted Exit → Target Site`) using Mihomo's [`dialer-proxy`](https://wiki.metacubex.one/en/config/proxies/dialer-proxy/) field, keeping your custom exit node intact across subscription updates.

Instead of binding `dialer-proxy` to a single subscription node name (which breaks whenever that node goes offline or is renamed), this transform binds the exit node to a dedicated `Chain-Transit` proxy group so you can switch or auto-test the transit hop at any time:

- `Residential-Exit`: your custom Socks5, HTTP, Shadowsocks, VLESS, or WireGuard exit server with `dialer-proxy: "Chain-Transit"`.
- `Residential-IP`: the outbound selector group referenced by routing rules (allowing quick fallback to `Proxies` or `DIRECT`).
- `Chain-Transit`: the entry/transit selector group pointing to your subscription's `Proxies` group.

Requires a core that supports `dialer-proxy` (Mihomo or Mihomo Alpha). See [Cores and configuration compatibility](/networking/cores-and-runtime/) before applying.

## Configure landing credentials visually with masked passwords

Choose the JavaScript `defineTransform` variant and click **Configure Options** on the transform card to fill in **Landing Proxy Host / IP**, **Port**, **Socks5 Username**, **Socks5 Password** (`format: "password"`, masked in UI and diagnostic logs), and **Upstream Transit Group** without editing YAML or source code.
