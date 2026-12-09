export default function main(config) {
  // 1. Inject your static residential IP or self-hosted landing server.
  // Replace server, port, username, and password with your actual credentials.
  const exitNode = {
    name: "Residential-Exit",
    type: "socks5",
    server: "198.51.100.10",
    port: 1080,
    username: "your-username",
    password: "your-password",
    // tls: false,
    // 'skip-cert-verify': false,
    udp: true,
    "dialer-proxy": "Chain-Transit",
  };

  // 2. Prepend the landing selector group and the transit hop group.
  const chainGroups = [
    {
      name: "Residential-IP",
      type: "select",
      proxies: ["Residential-Exit", "Proxies", "DIRECT"],
    },
    {
      name: "Chain-Transit",
      type: "select",
      proxies: ["Proxies"],
    },
  ];

  // 3. Route services that require a clean static / residential exit IP.
  const chainRules = [
    "DOMAIN-SUFFIX,anthropic.com,Residential-IP",
    "DOMAIN-SUFFIX,claude.ai,Residential-IP",
    "DOMAIN-SUFFIX,openai.com,Residential-IP",
    "DOMAIN-SUFFIX,chatgpt.com,Residential-IP",
  ];

  if (Array.isArray(config.proxies)) {
    config.proxies = [exitNode, ...config.proxies];
  }
  if (Array.isArray(config["proxy-groups"])) {
    config["proxy-groups"] = [...chainGroups, ...config["proxy-groups"]];
  }
  if (Array.isArray(config.rules)) {
    config.rules = [...chainRules, ...config.rules];
  }

  return config;
}
