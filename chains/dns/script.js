export default function main(config) {
  // Simple tier: replace the whole dns block with encrypted resolvers.
  config.dns = {
    enable: true,
    ipv6: false,
    listen: "127.0.0.1:7874",
    "use-hosts": true,
    "use-system-hosts": false,
    "default-nameserver": ["tls://223.5.5.5", "tls://223.6.6.6"],
    nameserver: [
      "tls://223.5.5.5",
      "tls://223.6.6.6",
      "https://223.5.5.5/dns-query",
      "https://dns.alidns.com/dns-query",
    ],
    "proxy-server-nameserver": ["tls://223.5.5.5", "tls://223.6.6.6"],
    "enhanced-mode": "redir-host",
  };

  return config;
}
