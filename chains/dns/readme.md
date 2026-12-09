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

## DNS Server Reference

A larger set of resolvers to mix and match. Everything below is commented out. Copy the entries you want into a `nameserver`, `fallback`, `proxy-server-nameserver`, or `default-nameserver` list above and remove the leading `#`. `default-nameserver` only accepts plain IP addresses, so use the plaintext entries there for bootstrap.

```yaml
# ===== Plaintext (bootstrap / default-nameserver only) =====
# - 223.5.5.5                     # AliDNS
# - 223.6.6.6                     # AliDNS
# - 119.29.29.29                  # DNSPod
# - 114.114.114.114               # 114DNS
# - 114.114.115.115               # 114DNS
# - 180.76.76.76                  # Baidu DNS
# - 1.1.1.1                       # Cloudflare
# - 1.0.0.1                       # Cloudflare
# - 8.8.8.8                       # Google
# - 8.8.4.4                       # Google
# - 9.9.9.9                       # Quad9
# - 149.112.112.112               # Quad9

# ===== Domestic DoH =====
# - https://dns.alidns.com/dns-query       # AliDNS
# - https://doh.pub/dns-query              # dns.pub / DNSPod
# - https://1.12.12.12/dns-query           # DNSPod (IP)
# - https://120.53.53.53/dns-query         # DNSPod (IP)
# - https://doh.360.cn/dns-query           # 360

# ===== Domestic DoT =====
# - tls://dns.alidns.com                   # AliDNS
# - tls://223.5.5.5                        # AliDNS (IP)
# - tls://223.6.6.6                        # AliDNS (IP)
# - tls://dot.pub                          # dns.pub / DNSPod
# - tls://119.29.29.29                     # DNSPod (IP)
# - tls://dot.360.cn                       # 360

# ===== International DoH =====
# - https://cloudflare-dns.com/dns-query   # Cloudflare
# - https://1.1.1.1/dns-query              # Cloudflare (IP)
# - https://1.0.0.1/dns-query              # Cloudflare (IP)
# - https://dns.google/dns-query           # Google
# - https://dns.quad9.net/dns-query        # Quad9
# - https://9.9.9.9/dns-query              # Quad9 (IP)
# - https://doh.opendns.com/dns-query      # OpenDNS
# - https://doh.dns.sb/dns-query           # DNS.SB
# - https://dns0.eu                        # DNS0.eu
# - https://zero.dns0.eu                   # DNS0.eu Zero
# - https://doh.libredns.gr/dns-query      # LibreDNS
# - https://dns.mullvad.net/dns-query      # Mullvad

# ===== International DoH (security / adblock / family) =====
# - https://adblock.dns.mullvad.net/dns-query          # Mullvad Adblock
# - https://base.dns.mullvad.net/dns-query             # Mullvad Base
# - https://dns.adguard-dns.com/dns-query              # AdGuard
# - https://dns-family.adguard-dns.com/dns-query       # AdGuard Family
# - https://unfiltered.adguard-dns.com/dns-query       # AdGuard Unfiltered
# - https://doh.cleanbrowsing.org/doh/security-filter/ # CleanBrowsing Security
# - https://doh.cleanbrowsing.org/doh/family-filter/   # CleanBrowsing Family
# - https://doh.familyshield.opendns.com/dns-query     # OpenDNS FamilyShield
# - https://kids.dns0.eu                               # DNS0.eu Kids
# - https://freedns.controld.com/p0                    # ControlD Unfiltered
# - https://freedns.controld.com/p1                    # ControlD Malware
# - https://freedns.controld.com/p2                    # ControlD Ads & Trackers

# ===== International DoT =====
# - tls://dns.google                       # Google
# - tls://one.one.one.one                  # Cloudflare
# - tls://1.1.1.1                          # Cloudflare (IP)
# - tls://1.0.0.1                          # Cloudflare (IP)
# - tls://dns.quad9.net                    # Quad9
# - tls://9.9.9.9                          # Quad9 (IP)
# - tls://dns.adguard-dns.com              # AdGuard
# - tls://dns.mullvad.net                  # Mullvad
# - tls://dot.sb                           # DNS.SB
# - tls://dns0.eu                          # DNS0.eu
# - tls://freedns.controld.com             # ControlD

# ===== DoQ / DNS over QUIC (optional) =====
# - quic://dns.adguard-dns.com             # AdGuard
# - quic://dns.quad9.net                   # Quad9
# - quic://dns0.eu                         # DNS0.eu
```
