---
title: "Custom Routing: Apps, AI & Anti-PCDN"
description: "Copy-ready transform that prepends AI and ad-block proxy groups plus high-priority rules for apps, AI platforms, PCDN blocking, and LAN subnets."
order: 1
---

Prepends `AI-Services` and `Ad-Block` proxy groups with high-priority routing rules for desktop processes (`PROCESS-NAME`), AI platforms, PCDN upload blocking, and private LAN subnets without being overwritten on subscription updates.

Rules use `prepend__rules` so they evaluate before subscription rules and the final `MATCH` fallback. Replace `Proxies` in `AI-Services` with your subscription's main proxy group (or a residential-IP group; see [Proxy Chaining with Residential IP](/transform-examples/dialer-proxy-chain/)).

`PROCESS-NAME` matching and `expected-status` checks depend on the selected core and `find-process-mode`; see [Cores, Control Channel, and Runtime Fields](/networking/cores-and-runtime/).

## Optional: Block non-CN UDP 443 (QUIC) on Mihomo

To make browsers fall back to TCP HTTP/2 when cross-border UDP paths are congested:

```yaml
prepend__rules:
  - AND,((NETWORK,UDP),(DST-PORT,443),(NOT,((GEOIP,CN)))),REJECT
```
