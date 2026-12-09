export default function main(config) {
  // 1. 添加 Mihomo 原生 Tailscale 节点
  const tailscale = {
    name: "Tailscale",
    type: "tailscale",
    hostname: "nyanpasu-tailscale",
    // "auth-key": "tskey-auth-xxxxxxxxxxxx",
    "state-dir": "nyanpasu-ts-state",
    // "accept-routes": true,
    udp: true,
    // "control-url": "https://controlplane.tailscale.com",
    // ephemeral: false,
    // "exit-node": "",
    // "exit-node-allow-lan-access": false,
  };

  // 2. 添加策略组（可选）
  const group = {
    name: "Home-Tailscale",
    type: "select",
    proxies: ["Tailscale", "DIRECT"],
  };

  // 3. 前置规则
  const extraRules = [
    "IP-CIDR,100.64.0.0/10,Home-Tailscale,no-resolve",
    // "IP-CIDR,192.168.1.0/24,Home-Tailscale,no-resolve",
    "IP-CIDR6,fd7a:115c:a1e0::/48,Home-Tailscale,no-resolve",
    "DOMAIN-SUFFIX,ts.net,Home-Tailscale",
  ];

  // 4. DNS 适配
  return {
    ...config,
    proxies: [tailscale, ...(config.proxies ?? [])],
    "proxy-groups": [group, ...(config["proxy-groups"] ?? [])],
    rules: [...extraRules, ...(config.rules ?? [])],
    dns: {
      ...config.dns,
      "nameserver-policy": {
        ...config.dns?.["nameserver-policy"],
        "+.ts.net": "100.100.100.100#Tailscale",
      },
    },
  };
}
