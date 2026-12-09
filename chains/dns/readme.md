---
title: "DNS Configuration"
---

These examples replace the DNS section using the `override__dns` directive. Pick the one that matches what you need. `override__dns` replaces an existing `dns` block and is skipped if no `dns` block exists; if your configuration has no `dns` section yet, use a plain `dns:` key instead so it is merged in.

## Simple

Encrypted DoT/DoH resolvers with `redir-host`. A sensible default that avoids plaintext DNS without extra tuning.

```yaml
override__dns:
  enable: true
  ipv6: false
  listen: 127.0.0.1:7874
  use-hosts: true
  use-system-hosts: false

  default-nameserver:
    - tls://119.29.29.29
    - tls://223.5.5.5

  nameserver:
    - tls://119.29.29.29
    - tls://223.5.5.5
    - https://dns.pub/dns-query
    - https://dns.alidns.com/dns-query

  proxy-server-nameserver:
    - tls://119.29.29.29
    - tls://223.5.5.5

  enhanced-mode: redir-host
```

## Full

Everything turned on: `fake-ip`, fallback anti-pollution, per-domain `nameserver-policy`, `hosts`, cache tuning, and dedicated resolvers for proxy servers and direct connections. Treat it as a reference and remove what you do not need.

```yaml
override__dns:
  enable: true
  ipv6: true
  listen: 127.0.0.1:1053
  use-hosts: true
  use-system-hosts: false
  respect-rules: false

  # Resolve the DoH/DoT hostnames below (plain IPs only).
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
    - 1.1.1.1

  # Main resolvers (encrypted).
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
    - https://dns.google/dns-query
    - https://cloudflare-dns.com/dns-query

  # Resolvers for proxy server hostnames.
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

  # Resolvers for direct connections.
  direct-nameserver:
    - https://dns.alidns.com/dns-query
  direct-nameserver-follow-policy: false

  # Concurrent fallback resolvers used to resist poisoning.
  fallback:
    - https://dns.google/dns-query
    - https://cloudflare-dns.com/dns-query
    - tls://dns.google

  fallback-filter:
    geoip: true
    geoip-code: CN
    ipcidr:
      - 240.0.0.0/4
      - 127.0.0.1/32
    domain:
      - "+.google.com"
      - "+.facebook.com"
      - "+.youtube.com"

  # Route specific domains to specific resolvers.
  nameserver-policy:
    "geosite:cn,private":
      - https://dns.alidns.com/dns-query
      - https://doh.pub/dns-query
    "geosite:geolocation-!cn":
      - https://dns.google/dns-query
      - https://cloudflare-dns.com/dns-query

  enhanced-mode: fake-ip
  fake-ip-range: 198.18.0.1/16
  fake-ip-filter:
    - "*.lan"
    - "*.local"
    - "*.arpa"
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    - "localhost.ptlogin2.qq.com"
  fake-ip-filter-mode: blacklist
  fake-ip-ttl: 1

  cache-algorithm: arc
  prefer-h3: false

  hosts:
    "dns.google": 8.8.8.8
    "cloudflare-dns.com": 1.1.1.1
```

## Secure

Privacy-first. Only encrypted resolvers (DoH/DoT), with IP-literal DoH endpoints to minimise bootstrap leakage, plus `fake-ip`, `respect-rules`, and fallback validation against poisoning.

```yaml
override__dns:
  enable: true
  ipv6: true
  listen: 127.0.0.1:1053
  use-hosts: false
  use-system-hosts: false
  respect-rules: true

  # Bootstrap only. The DoH endpoints below use IP literals, so this is rarely used.
  default-nameserver:
    - 9.9.9.9
    - 1.1.1.1

  # Encrypted resolvers only. IP-literal DoH endpoints avoid bootstrap leaks.
  nameserver:
    - https://9.9.9.9/dns-query
    - https://1.1.1.1/dns-query
    - https://dns.quad9.net/dns-query
    - https://mozilla.cloudflare-dns.com/dns-query

  # Resolvers for proxy server hostnames.
  proxy-server-nameserver:
    - https://9.9.9.9/dns-query
    - https://1.1.1.1/dns-query

  # Encrypted fallback resolvers used to validate against poisoning.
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

  # Send non-CN domains to privacy-friendly encrypted resolvers.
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
