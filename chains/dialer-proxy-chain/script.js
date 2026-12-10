import { defineTransform } from "nyan:sdk";

export default defineTransform({
  meta: {
    name: "Residential IP Proxy Chain (dialer-proxy)",
    version: "1.0.0",
    description: "Chain a static residential or self-hosted Socks5 exit behind an upstream transit group in Mihomo",
  },
  schema: {
    type: "object",
    properties: {
      server: {
        type: "string",
        title: "Landing Proxy Host / IP",
        default: "198.51.100.10",
        minLength: 1,
      },
      port: {
        type: "integer",
        title: "Landing Proxy Port",
        default: 1080,
        minimum: 1,
        maximum: 65535,
      },
      username: {
        type: "string",
        title: "Socks5 Username",
        default: "your-username",
      },
      password: {
        type: "string",
        title: "Socks5 Password",
        format: "password",
        default: "your-password",
      },
      transitGroup: {
        type: "string",
        title: "Upstream Transit Group (dialer-proxy)",
        description: "Exact name of the subscription proxy group or node used for the first hop",
        default: "Chain-Transit",
        minLength: 1,
      },
    },
    required: ["server", "port", "transitGroup"],
  },
  uiSchema: {
    type: "VerticalLayout",
    elements: [
      {
        type: "Group",
        label: "Landing Socks5 Endpoint & Credentials",
        elements: [
          {
            type: "HorizontalLayout",
            elements: [
              { type: "Control", scope: "#/properties/server" },
              { type: "Control", scope: "#/properties/port" },
            ],
          },
          {
            type: "HorizontalLayout",
            elements: [
              { type: "Control", scope: "#/properties/username" },
              {
                type: "Control",
                scope: "#/properties/password",
                options: { format: "password" },
              },
            ],
          },
        ],
      },
      {
        type: "Group",
        label: "Multi-Hop Upstream Transit",
        elements: [{ type: "Control", scope: "#/properties/transitGroup" }],
      },
    ],
  },
  transform(ctx) {
    const { config: config, options } = ctx;

    // 1. Inject your static residential IP or self-hosted landing server.
      // Replace server, port, username, and password with your actual credentials.
      const exitNode = {
        name: "Residential-Exit",
        type: "socks5",
        server: options.server,
        port: options.port,
        username: options.username,
        password: options.password,
        // tls: false,
        // 'skip-cert-verify': false,
        udp: true,
        "dialer-proxy": options.transitGroup,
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
  },
});
