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
