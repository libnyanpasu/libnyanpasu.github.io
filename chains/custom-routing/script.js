export default function main(config) {
  // 1. Prepend dedicated groups for AI services and PCDN / ad blocking.
  // Replace "Proxies" with your subscription's main proxy group name if needed.
  const extraGroups = [
    {
      name: "AI-Services",
      type: "select",
      url: "https://chatgpt.com",
      "expected-status": "200",
      proxies: ["Proxies", "DIRECT"],
    },
    {
      name: "Ad-Block",
      type: "select",
      proxies: ["REJECT", "DIRECT"],
    },
  ];

  // 2. Prepend high-priority rules before the subscription's own rules and MATCH.
  const extraRules = [
    "PROCESS-NAME,qbittorrent.exe,DIRECT",
    "PROCESS-NAME,qBittorrent,DIRECT",
    "PROCESS-NAME,aria2c.exe,DIRECT",
    "PROCESS-NAME,aria2c,DIRECT",
    "PROCESS-NAME,steam.exe,DIRECT",
    "DOMAIN-SUFFIX,pcdn.bilivideo.cn,Ad-Block",
    "DOMAIN-SUFFIX,mcdn.bilivideo.cn,Ad-Block",
    "DOMAIN-KEYWORD,pcdn,Ad-Block",
    "DOMAIN-SUFFIX,anthropic.com,AI-Services",
    "DOMAIN-SUFFIX,claude.ai,AI-Services",
    "DOMAIN-SUFFIX,openai.com,AI-Services",
    "DOMAIN-SUFFIX,chatgpt.com,AI-Services",
    "DOMAIN-SUFFIX,gemini.google.com,AI-Services",
    "DOMAIN-SUFFIX,cn,DIRECT",
    "IP-CIDR,192.168.0.0/16,DIRECT,no-resolve",
    "IP-CIDR,10.0.0.0/8,DIRECT,no-resolve",
  ];

  if (Array.isArray(config["proxy-groups"])) {
    config["proxy-groups"] = [...extraGroups, ...config["proxy-groups"]];
  }
  if (Array.isArray(config.rules)) {
    config.rules = [...extraRules, ...config.rules];
  }

  return config;
}
