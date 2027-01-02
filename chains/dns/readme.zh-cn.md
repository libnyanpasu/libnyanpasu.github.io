---
title: "DNS 防泄漏、防污染与 Fake-IP 排障"
description: "可直接复制的 DNS 转换：简单、完整、安全三档配置，防止 DNS 泄漏并支持 Fake-IP。"
order: 6
---

先声明 `dns:` 再执行 `override__dns`，可在源订阅缺少 `dns` 段时自动创建，在已有 `dns` 段时完整替换且不残留旧子键。下方 `script.*` 实现的是 **简单（Simple）** 档位；需要 `fake-ip` 与防泄漏策略时，可复制 **完整防泄漏（Full）** 或 **隐私强化（Secure）** 档位。

启用自定义 DNS 转换前，先确认以下设置（参见[管线优先级与排障指南](/zh-cn/features/pipeline-and-debugging/)）：

- 关闭 Nyanpasu 内置的 **DNS 设置** 覆写，避免后处理替换你的 `dns` 配置。
- 启用 **Clash 字段过滤** 时，放行 `dns`（及使用到的 `hosts`）。
- `respect-rules`、`proxy-server-nameserver`、`direct-nameserver`、`cache-algorithm` 依赖所选内核，参见[多内核、控制通道与运行时字段治理](/zh-cn/networking/cores-and-runtime/)。

> **不再推荐使用 DNSPod：** DNSPod [已公告免费版 DoH、DoT 不再公开 IP 接入](https://docs.dnspod.cn/notices/mian-fei-ban-dot-dohbu-zai-gong-kai-ipjie-ru-de-gong-gao/)。以下示例改用阿里 AliDNS（`223.5.5.5`、`223.6.6.6`）；现有配置中的 `1.12.12.12`、`120.53.53.53` 也应替换。

## 简单（Simple）

加密 DoT/DoH 解析器配合 `redir-host`，避免明文 DNS 查询且不引入 Fake-IP。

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

## 完整防泄漏（Full）

面向 Mihomo 的 `fake-ip` 防泄漏配置：将 `proxy-server-nameserver` 与 `direct-nameserver` 固定为国内 DoH 以避免节点域名解析死锁，通过 `respect-rules: true` 与 `nameserver-policy` 分离国内外解析，并包含覆盖 Windows NCSI 探测、QQ/微信桌面登录回调、主机 STUN、NTP 与局域网发现的 `fake-ip-filter`。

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

  # 仅用于解析下方 DoH/DoT 服务器自身域名（必须填纯 IP）。
  default-nameserver:
    - 223.5.5.5
    - 223.6.6.6
    - 1.1.1.1

  # 主加密解析器（开启 respect-rules 后遵循代理分流规则出站，防止境外域名向国内 DNS 泄露）。
  nameserver:
    - https://cloudflare-dns.com/dns-query
    - https://dns.google/dns-query

  # 专门用于解析机场代理服务器节点域名的国内加密 DNS，避免引导死锁。
  proxy-server-nameserver:
    - https://dns.alidns.com/dns-query
    - https://223.5.5.5/dns-query

  # 命中 DIRECT 规则的流量所使用的国内加密 DNS，确保国内 CDN 解析到就近节点。
  direct-nameserver:
    - https://dns.alidns.com/dns-query
    - https://223.5.5.5/dns-query
  direct-nameserver-follow-policy: false

  # 按域名归属分流解析器。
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
    # 局域网、mDNS 与反向解析
    - "*.lan"
    - "*.local"
    - "*.arpa"
    - "WORKGROUP"
    # Windows 联网状态探测（解决任务栏出现“无 Internet 小地球”图标）
    - "+.msftconnecttest.com"
    - "+.msftncsi.com"
    # 系统时间同步（NTP）
    - "time.*.com"
    - "ntp.*.com"
    # 桌面端 QQ / 微信本地快速登录回调
    - "localhost.ptlogin2.qq.com"
    - "localhost.sec.qq.com"
    - "localhost.work.weixin.qq.com"
    # 游戏联机语音与主机 STUN NAT 穿透（Switch / PlayStation / Xbox）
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

## 隐私强化（Secure）

仅采用纯 IP 端点的加密 DoH 解析器以消除引导阶段的域名解析泄露，搭配 `fake-ip`、`respect-rules: true` 与 `fallback` 抗污染校验。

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

## 常用公共 DNS 参考表

可按需取消 `#` 注释后组合填入上方列表（注意 `default-nameserver` 仅接受纯 IP 地址）：

```yaml
# ===== 明文 IP（仅用于引导 / default-nameserver） =====
# - 223.5.5.5                     # 阿里 AliDNS
# - 223.6.6.6                     # 阿里 AliDNS
# - 1.1.1.1                       # Cloudflare
# - 8.8.8.8                       # Google
# - 9.9.9.9                       # Quad9

# ===== 国内 DoH / DoT =====
# - https://dns.alidns.com/dns-query       # AliDNS
# - https://223.5.5.5/dns-query            # AliDNS (纯 IP)
# - https://223.6.6.6/dns-query            # AliDNS (纯 IP)
# - tls://223.5.5.5                        # AliDNS (纯 IP)
# - tls://223.6.6.6                        # AliDNS (纯 IP)

# ===== 国际 DoH / DoT / DoQ =====
# - https://cloudflare-dns.com/dns-query   # Cloudflare
# - https://1.1.1.1/dns-query              # Cloudflare (纯 IP)
# - https://dns.google/dns-query           # Google
# - https://dns.quad9.net/dns-query        # Quad9
# - https://dns.adguard-dns.com/dns-query  # AdGuard 去广告
# - tls://one.one.one.one                  # Cloudflare DoT
# - quic://dns.adguard-dns.com             # AdGuard DoQ
```
