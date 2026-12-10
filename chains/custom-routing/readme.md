---
title: "Custom Routing: Apps, AI & Anti-PCDN"
description: "Copy-ready transform that prepends AI and ad-block proxy groups plus high-priority rules for apps, AI platforms, PCDN blocking, and LAN subnets."
order: 1
---

Prepends dedicated `AI-Services` and `Ad-Block` proxy groups together with high-priority routing rules for desktop processes (`PROCESS-NAME`), AI platforms, PCDN upload blocking, and private LAN subnets—without being overwritten when your remote subscription updates.

Rules are inserted with `prepend__rules` so they run **before** your subscription's built-in rules and final `MATCH` fallback. Replace `Proxies` in `AI-Services` with the name of your subscription's main proxy group (or a dedicated residential-IP group; see [Proxy Chaining with Residential IP](/transform-examples/dialer-proxy-chain/)).

`PROCESS-NAME` matching and `expected-status` health checks depend on the selected core and process-matching mode (`find-process-mode`); see [Cores and configuration compatibility](/networking/cores-and-runtime/) before applying.

## Optional: Block Cross-Border UDP 443 (QUIC) on Mihomo

If YouTube or Google streams stall over congested UDP paths, Mihomo supports logical `AND` / `NOT` rules to reject non-CN `UDP 443` traffic so browsers fall back to TCP HTTP/2 smoothly:

```yaml
prepend__rules:
  - AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((GEOIP,CN)))),REJECT
```
