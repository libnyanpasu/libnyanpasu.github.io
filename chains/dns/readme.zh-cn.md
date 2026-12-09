---
title: "DNS 配置"
---

以下示例通过 `override__dns` 指令整体替换 DNS 配置，可按需选择。`override__dns` 会替换已存在的 `dns` 段，若配置中不存在 `dns` 段则会被跳过；如果你的配置还没有 `dns` 段，请改用普通 `dns:` 键进行合并。

## 简单

使用加密的 DoT/DoH 解析器，`redir-host` 模式。适合大多数场景，避免明文 DNS 泄露又无需额外调优。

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

## 超全

开启全部常用能力：`fake-ip`、fallback 防污染、分域名 `nameserver-policy`、`hosts`、缓存调优，以及为代理服务器和直连分别指定解析器。可作为参考模板，按需删减。

```yaml
override__dns:
  enable: true
  ipv6: true
  listen: 127.0.0.1:1053
  use-hosts: true
  use-system-hosts: false
  respect-rules: false

  # 用于解析下方 DoH/DoT 域名（仅纯 IP）。
  default-nameserver:
    - 223.5.5.5
    - 119.29.29.29
    - 1.1.1.1

  # 主解析器（加密）。
  nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query
    - https://dns.google/dns-query
    - https://cloudflare-dns.com/dns-query

  # 解析代理服务器节点的 DNS。
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://doh.pub/dns-query

  # 直连连接使用的 DNS。
  direct-nameserver:
    - https://dns.alidns.com/dns-query
  direct-nameserver-follow-policy: false

  # 并发备用解析器，用于抗污染校验。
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

  # 分域名指定解析器。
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

## 超级安全

隐私优先。仅使用加密解析器（DoH/DoT），并采用 IP 直连的 DoH 端点以减少引导阶段泄露，配合 `fake-ip`、`respect-rules` 与 fallback 防污染校验。

```yaml
override__dns:
  enable: true
  ipv6: true
  listen: 127.0.0.1:1053
  use-hosts: false
  use-system-hosts: false
  respect-rules: true

  # 仅作引导解析。下方 DoH 端点均为纯 IP，几乎不会用到。
  default-nameserver:
    - 9.9.9.9
    - 1.1.1.1

  # 仅使用加密解析器，IP 直连的 DoH 端点可避免引导泄露。
  nameserver:
    - https://9.9.9.9/dns-query
    - https://1.1.1.1/dns-query
    - https://dns.quad9.net/dns-query
    - https://mozilla.cloudflare-dns.com/dns-query

  # 解析代理服务器节点的 DNS。
  proxy-server-nameserver:
    - https://9.9.9.9/dns-query
    - https://1.1.1.1/dns-query

  # 加密备用解析器，用于抗污染校验。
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

  # 非中国域名走注重隐私的加密解析器。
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

## 常用 DNS 服务器

这里列出更多可自由组合的解析器，全部以注释形式给出。把需要的条目复制到上方的 `nameserver`、`fallback`、`proxy-server-nameserver` 或 `default-nameserver` 列表中，并去掉行首的 `#` 即可。注意 `default-nameserver` 只接受纯 IP，引导解析请选用下面的明文条目。

```yaml
# ===== 明文（仅用于引导 / default-nameserver） =====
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

# ===== 国内 DoH =====
# - https://dns.alidns.com/dns-query       # AliDNS
# - https://doh.pub/dns-query              # dns.pub / DNSPod
# - https://1.12.12.12/dns-query           # DNSPod (IP)
# - https://120.53.53.53/dns-query         # DNSPod (IP)
# - https://doh.360.cn/dns-query           # 360

# ===== 国内 DoT =====
# - tls://dns.alidns.com                   # AliDNS
# - tls://223.5.5.5                        # AliDNS (IP)
# - tls://223.6.6.6                        # AliDNS (IP)
# - tls://dot.pub                          # dns.pub / DNSPod
# - tls://119.29.29.29                     # DNSPod (IP)
# - tls://dot.360.cn                       # 360

# ===== 国外 DoH =====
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

# ===== 国外 DoH（安全 / 去广告 / 家庭） =====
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

# ===== 国外 DoT =====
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

# ===== DoQ（DNS over QUIC，可选） =====
# - quic://dns.adguard-dns.com             # AdGuard
# - quic://dns.quad9.net                   # Quad9
# - quic://dns0.eu                         # DNS0.eu
```
