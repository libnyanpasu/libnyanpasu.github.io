export default function main(config) {
  // 1. Add Mihomo native Tailscale node
  const tailscale = {
    name: "Tailscale",
    type: "tailscale",
    hostname: "nyanpasu-tailscale",
    // 'auth-key': 'tskey-auth-xxxxxxxxxxxx',
    "state-dir": "nyanpasu-ts-state",
    // 'accept-routes': true,
    udp: true,
    // 'control-url': 'https://controlplane.tailscale.com',
    // ephemeral: false,
    // 'exit-node': ''
  };

  // 2. Add selector group
  const group = {
    name: "Home-Tailscale",
    type: "select",
    proxies: ["Tailscale", "DIRECT"],
  };

  // 3. Prepend Tailnet and optional home LAN subnet rules
  const extraRules = [
    "IP-CIDR,100.64.0.0/10,Home-Tailscale,no-resolve",
    // 'IP-CIDR,192.168.1.0/24,Home-Tailscale,no-resolve',
    "IP-CIDR6,fd7a:115c:a1e0::/48,Home-Tailscale,no-resolve",
    "DOMAIN-SUFFIX,ts.net,Home-Tailscale",
  ];

  if (Array.isArray(config.proxies)) {
    config.proxies = [tailscale, ...config.proxies];
  }
  if (Array.isArray(config["proxy-groups"])) {
    config["proxy-groups"] = [group, ...config["proxy-groups"]];
  }
  if (Array.isArray(config.rules)) {
    config.rules = [...extraRules, ...config.rules];
  }

  // 4. Route MagicDNS lookups through the Tailscale node
  config.dns = {
    ...config.dns,
    "nameserver-policy": {
      ...config.dns?.["nameserver-policy"],
      "+.ts.net": "100.100.100.100#Tailscale",
    },
  };

  return config;
}
