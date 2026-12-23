---
title: "DNS Leak Protection & Fake-IP Setup"
description: "Copy-ready DNS transform with Simple, Full, and Secure tiers for leak protection and Fake-IP, in YAML Overlay, JavaScript, and Lua."
order: 6
---

Replaces the `dns` section cleanly using `dns:` followed by `override__dns` so the block is created even if your subscription has no `dns` section yet, without leaving stale subkeys behind. The `script.*` files below implement the **Simple** tier; copy **Full** or **Secure** into your transform if you need `fake-ip` and anti-leak policies.

Before applying a custom DNS transform, check two app settings (see [Pipeline Precedence and Debugging](/features/pipeline-and-debugging/)):

- Turn off Clash Nyanpasu's built-in **DNS Settings** override so post-processing does not replace your `dns` table.
- If **Clash Field Filter** is enabled under **Clash Settings**, make sure `dns` (and `hosts` if used) is allowed.
- Optional fields such as `respect-rules`, `proxy-server-nameserver`, `direct-nameserver`, and `cache-algorithm` depend on the selected core; see [Cores and configuration compatibility](/networking/cores-and-runtime/).

> **DNSPod is no longer recommended:** DNSPod has [announced that its free DoH and DoT services are no longer publicly offered over IP addresses](https://docs.dnspod.cn/notices/mian-fei-ban-dot-dohbu-zai-gong-kai-ipjie-ru-de-gong-gao/) (in Chinese). The examples on this page use AliDNS (`223.5.5.5`, `223.6.6.6`) instead. If your profile still lists `1.12.12.12`, `120.53.53.53`, or other DNSPod addresses, replace them too.

## Simple

Encrypted DoT/DoH resolvers with `redir-host`. A lightweight baseline that avoids plaintext DNS queries without Fake-IP side effects.

```yaml
dns:
  enable: true

override__dns:
  enable: true
  ipv6: false
  listen: 127.0.0.1:7874
  use-hosts: true
  use-system-hosts: false

  default-nameserver:
    - tls://223.5.5.5
    - tls://223.6.6.6

  nameserver:
    - tls://223.5.5.5
    - tls://223.6.6.6
    - https://223.5.5.5/dns-query
    - https://dns.alidns.com/dns-query

  proxy-server-nameserver:
    - tls://223.5.5.5
    - tls://223.6.6.6

  enhanced-mode: redir-host
```

## Full

Leak-resistant `fake-ip` setup for Mihomo: separates `proxy-server-nameserver` (preventing proxy-node hostname bootstrap deadlocks) and `direct-nameserver`, splits domestic vs. non-CN lookups via `nameserver-policy`, and includes a battle-tested `fake-ip-filter` list covering Windows connectivity probes (fixing the “no internet” globe icon), QQ/WeChat desktop sign-in callbacks, game console STUN checks, NTP, and LAN discovery.

```yaml
dns:
  enable: true

override__dns:
  enable: true
  ipv6: true
  listen: 127.0.0.1:1053
  use-hosts: true
  use-system-hosts: false
  respect-rules: true

  # Bootstrap plain-IP resolvers used only to resolve the DoH/DoT hostnames below.
  default-nameserver:
    - 223.5.5.5
    - 223.6.6.6
    - 1.1.1.1

  # Main encrypted resolvers (evaluated through proxy rules when respect-rules is true).
  nameserver:
    - https://cloudflare-dns.com/dns-query
    - https://dns.google/dns-query

  # Dedicated domestic resolvers for proxy server hostnames (avoids bootstrap deadlocks).
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://223.5.5.5/dns-query

  # Dedicated domestic resolvers for DIRECT outbound traffic.
  direct-nameserver:
    - https://dns.alidns.com/dns-query
    - https://223.5.5.5/dns-query
  direct-nameserver-follow-policy: false

  # Route domestic & private domains to domestic DoH, and non-CN domains to international DoH.
  nameserver-policy:
    "geosite:cn,private":
      - https://dns.alidns.com/dns-query
      - https://223.5.5.5/dns-query
    "geosite:geolocation-!cn":
      - https://cloudflare-dns.com/dns-query
      - https://dns.google/dns-query

  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter-mode: blacklist
  fake-ip-ttl: 1
  fake-ip-filter:
    # LAN, mDNS, and reverse lookups
    - "*.lan"
    - "*.local"
    - "*.arpa"
    - "WORKGROUP"
    # Windows NCSI connectivity probes (prevents false "No Internet" tray icon)
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    # NTP time sync
    - "time.*.com"
    - "ntp.*.com"
    # Desktop QQ / WeChat quick-login localhost callbacks
    - "localhost.ptlogin2.qq.com"
    - "localhost.sec.qq.com"
    - "localhost.work.weixin.qq.com"
    # Game voice / STUN NAT traversal (Switch, PlayStation, Xbox)
    - "+.stun.*.*"
    - "+.stun.*.*.*"
    - "*.n.n.srv.nintendo.net"
    - "+.stun.playstation.net"
    - "xbox.*.*.microsoft.com"
    - "+.xboxlive.com"

  cache-algorithm: arc
  prefer-h3: false

  hosts:
    "dns.google": 8.8.8.8
    "cloudflare-dns.com": 1.1.1.1
```

## Secure

Privacy-first setup using encrypted IP-literal DoH endpoints to eliminate bootstrap hostname leakage, paired with `fake-ip`, `respect-rules: true`, and fallback poisoning checks.

```yaml
dns:
  enable: true

override__dns:
  enable: true
  ipv6: true
  listen: 127.0.0.1:1053
  use-hosts: false
  use-system-hosts: false
  respect-rules: true

  default-nameserver:
    - 9.9.9.9
    - 1.1.1.1

  nameserver:
    - https://9.9.9.9/dns-query
    - https://1.1.1.1/dns-query
    - https://dns.quad9.net/dns-query
    - https://mozilla.cloudflare-dns.com/dns-query

  proxy-server-nameserver:
    - https://223.5.5.5/dns-query
    - https://223.6.6.6/dns-query

  fallback:
    - https://9.9.9.9/dns-query
    - https://dns.quad9.net/dns-query

  fallback-filter:
    geoip: true
    geoip-code: CN
    ipcidr:
      - 240.0.0.0/4
      - 0.0.0.0/8
      - 127.0.0.0/8

  nameserver-policy:
    "geosite:geolocation-!cn":
      - https://9.9.9.9/dns-query
      - https://1.1.1.1/dns-query

  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.arpa"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
  fake-ip-ttl: 1

  cache-algorithm: arc
  prefer-h3: true
```

## DNS Server Reference

Uncomment and mix any of the resolvers below into `nameserver`, `fallback`, `proxy-server-nameserver`, or `default-nameserver`. Note that `default-nameserver` accepts plain IP literals only.

```yaml
# ===== Plaintext (bootstrap / default-nameserver only) =====
# - 223.5.5.5                     # AliDNS
# - 223.6.6.6                     # AliDNS
# - 1.1.1.1                       # Cloudflare
# - 8.8.8.8                       # Google
# - 9.9.9.9                       # Quad9

# ===== Domestic DoH / DoT =====
# - https://dns.alidns.com/dns-query       # AliDNS
# - https://223.5.5.5/dns-query            # AliDNS (IP)
# - https://223.6.6.6/dns-query            # AliDNS (IP)
# - tls://223.5.5.5                        # AliDNS (IP)
# - tls://223.6.6.6                        # AliDNS (IP)

# ===== International DoH / DoT / DoQ =====
# - https://cloudflare-dns.com/dns-query   # Cloudflare
# - https://1.1.1.1/dns-query              # Cloudflare (IP)
# - https://dns.google/dns-query           # Google
# - https://dns.quad9.net/dns-query        # Quad9
# - https://dns.adguard-dns.com/dns-query  # AdGuard Adblock
# - tls://one.one.one.one                  # Cloudflare DoT
# - quic://dns.adguard-dns.com             # AdGuard DoQ
```
