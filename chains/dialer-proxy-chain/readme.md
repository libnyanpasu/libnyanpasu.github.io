---
title: "Proxy Chaining with Residential IP"
description: "Copy-ready transform that builds a two-hop proxy chain through a transit group to a residential or self-hosted exit using Mihomo's dialer-proxy."
order: 3
---

Builds a two-hop proxy chain (`Local Device → Transit Group → Residential / Self-Hosted Exit → Target`) using Mihomo's [`dialer-proxy`](https://wiki.metacubex.one/en/config/proxies/dialer-proxy/) field without losing your exit node on subscription updates.

Binding `dialer-proxy` to a `Chain-Transit` group instead of a single node lets you switch or auto-test the transit hop at any time:

- `Residential-Exit`: SOCKS5, HTTP, Shadowsocks, VLESS, or WireGuard exit server with `dialer-proxy: "Chain-Transit"`.
- `Residential-IP`: Outbound selector group referenced by routing rules (with fallback to `Proxies` or `DIRECT`).
- `Chain-Transit`: Transit selector group pointing to your subscription's `Proxies` group.

Requires a core supporting `dialer-proxy` (Mihomo or Mihomo Alpha). See [Cores, Control Channel, and Runtime Fields](/networking/cores-and-runtime/).

## Configure credentials with the options form

In the JavaScript `defineTransform` variant, click **Configure Options** on the transform card to set **Landing Proxy Host / IP**, **Port**, **Socks5 Username**, **Socks5 Password** (`format: "password"`, masked in UI and logs), and **Upstream Transit Group** without editing code.
