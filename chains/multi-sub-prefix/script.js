import { defineTransform } from "nyan:sdk";

// Change this prefix per contributor subscription (e.g., "[Primary] " or "[Backup] ")

export default defineTransform({
  meta: {
    name: "Multi-Subscription Node Prefix",
    version: "1.0.0",
    description: "Prepend a provider tag to every proxy name and group reference before Composition merge",
  },
  schema: {
    type: "object",
    properties: {
      prefix: {
        type: "string",
        title: "Default Node Prefix",
        description: "Prepended to every proxy node (can be overridden per subscription via Script Storage key 'prefix' in profile scope)",
        default: "[Primary] ",
        minLength: 1,
        maxLength: 32,
      },
    },
    required: ["prefix"],
  },
  transform(ctx) {
    const { config: config, options, storage } = ctx;
    const profilePrefix = storage.get("prefix", { scope: "profile" });
    const PREFIX =
      typeof profilePrefix === "string" && profilePrefix.length > 0
        ? profilePrefix
        : options.prefix;

      if (!Array.isArray(config.proxies) || config.proxies.length === 0) {
        return config;
      }

      const counts = new Map();
      const renameMap = new Map();

      // 1. Prefix and deduplicate every proxy node name
      for (const proxy of config.proxies) {
        const oldName = String(proxy?.name ?? "").trim();
        if (!oldName) continue;

        const baseName = oldName.startsWith(PREFIX) ? oldName : `${PREFIX}${oldName}`;
        const seen = (counts.get(baseName) ?? 0) + 1;
        counts.set(baseName, seen);

        const newName = seen === 1 ? baseName : `${baseName} #${seen}`;
        proxy.name = newName;
        if (!renameMap.has(oldName)) {
          renameMap.set(oldName, newName);
        }
      }

      // 2. Keep dialer-proxy references in sync
      for (const proxy of config.proxies) {
        const dialer = proxy?.["dialer-proxy"];
        if (typeof dialer === "string" && renameMap.has(dialer)) {
          proxy["dialer-proxy"] = renameMap.get(dialer);
        }
      }

      // 3. Keep internal proxy-groups references valid when activated standalone
      if (Array.isArray(config["proxy-groups"])) {
        for (const group of config["proxy-groups"]) {
          if (Array.isArray(group?.proxies)) {
            group.proxies = group.proxies.map((name) => renameMap.get(name) ?? name);
          }
        }
      }

      return config;
  },
});
