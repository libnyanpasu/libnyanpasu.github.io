import { defineTransform } from "nyan:sdk";

const HIGH_RATE_EXCLUDE_REGEX = "(?i)([2-9]|[1-9][0-9]+)(\\.[0-9]+)?\\s*([x×✕✖]|倍)";

const DUMMY_KEYWORDS = [
  "剩余流量",
  "套餐到期",
  "过期时间",
  "官网",
  "网址",
  "重置",
  "traffic",
  "expire",
  "website",
];

const REGIONS = [
  { name: "Auto-HK", keywords: ["香港", "🇭🇰", "hong kong", "hongkong"], code: "hk" },
  { name: "Auto-TW", keywords: ["台湾", "台北", "🇹🇼", "taiwan"], code: "tw" },
  { name: "Auto-JP", keywords: ["日本", "东京", "大阪", "🇯🇵", "japan"], code: "jp" },
  { name: "Auto-SG", keywords: ["新加坡", "狮城", "🇸🇬", "singapore"], code: "sg" },
  {
    name: "Auto-US",
    keywords: ["美国", "洛杉矶", "硅谷", "🇺🇸", "united states", "america"],
    code: "us",
  },
];

function isDummyNode(name) {
  const lower = name.toLowerCase();
  return DUMMY_KEYWORDS.some((kw) => lower.includes(kw));
}

function parseMultiplier(name) {
  // Match patterns like "2x", "2.5X", "×3", "3倍", "1.5倍率" without matching words like "v2ray"
  const suffix = /(?:^|[^a-zA-Z0-9])(\d+(?:\.\d+)?)\s*(?:[xX](?![a-zA-Z])|×|✕|✖|倍)/.exec(name);
  if (suffix) return Number(suffix[1]);
  const prefix = /(?:^|[^a-zA-Z])(?:[xX]|×|✕|✖)\s*(\d+(?:\.\d+)?)(?![0-9.])/.exec(name);
  if (prefix) return Number(prefix[1]);
  return 1.0;
}

function matchesRegion(name, region) {
  const lower = name.toLowerCase();
  if (region.keywords.some((kw) => lower.includes(kw))) return true;
  const codeRegex = new RegExp(`(?:^|[^a-z])${region.code}(?:[^a-z]|$)`);
  return codeRegex.test(lower);
}

export default defineTransform({
  meta: {
    name: "Node Cleanup, Multiplier Cap & Auto Regional Groups",
    version: "1.0.0",
    description: "Strip quota/expiry dummy nodes, cap auto-test group multipliers, and build regional url-test groups",
  },
  schema: {
    type: "object",
    properties: {
      maxMultiplier: {
        type: "number",
        title: "Max Auto-Group Multiplier",
        description: "Nodes above this billing multiplier remain manually selectable but are excluded from url-test groups",
        default: 1.5,
        minimum: 0.1,
        maximum: 20,
        multipleOf: 0.1,
      },
      testUrl: {
        type: "string",
        title: "Latency Health-Check URL",
        default: "https://www.gstatic.com/generate_204",
        minLength: 8,
      },
      interval: {
        type: "integer",
        title: "Health-Check Interval (seconds)",
        default: 300,
        minimum: 30,
        maximum: 3600,
      },
    },
  },
  uiSchema: {
    type: "VerticalLayout",
    elements: [
      {
        type: "Group",
        label: "Multiplier & Health-Check Policy",
        elements: [
          {
            type: "HorizontalLayout",
            elements: [
              { type: "Control", scope: "#/properties/maxMultiplier" },
              { type: "Control", scope: "#/properties/interval" },
            ],
          },
          {
            type: "Control",
            scope: "#/properties/testUrl",
            options: { placeholder: "https://www.gstatic.com/generate_204" },
          },
        ],
      },
    ],
  },
  transform(ctx) {
    const { config: config, options, storage } = ctx;
    const MAX_MULTIPLIER = Number(storage.get("max_multiplier", { scope: "profile" }) ?? options.maxMultiplier);
    const TEST_URL = options.testUrl;

      if (!Array.isArray(config.proxies) || config.proxies.length === 0) {
        return config;
      }

      // 1. Remove dummy info nodes from top-level proxies
      const removedDummy = new Set();
      const validProxies = [];
      const highRateNames = new Set();
      const lowRateNames = [];

      for (const proxy of config.proxies) {
        const name = String(proxy?.name ?? "");
        if (!name || isDummyNode(name)) {
          if (name) removedDummy.add(name);
          continue;
        }
        validProxies.push(proxy);
        if (parseMultiplier(name) > MAX_MULTIPLIER) {
          highRateNames.add(name);
        } else {
          lowRateNames.push(name);
        }
      }
      config.proxies = validProxies;

      const groups = Array.isArray(config["proxy-groups"]) ? config["proxy-groups"] : [];
      const autoTypes = new Set(["url-test", "fallback", "load-balance"]);

      // 2. Clean stale dummy references and exclude high-rate nodes from auto groups
      for (const group of groups) {
        const isAuto = autoTypes.has(group?.type);
        if (Array.isArray(group?.proxies)) {
          const cleaned = group.proxies.filter((p) => !removedDummy.has(p));
          const rateFiltered = isAuto ? cleaned.filter((p) => !highRateNames.has(p)) : cleaned;
          if (
            rateFiltered.length > 0 ||
            group["include-all"] ||
            group["include-all-proxies"] ||
            group.use
          ) {
            group.proxies = rateFiltered;
          } else if (cleaned.length > 0) {
            group.proxies = cleaned;
          }
        }
        if (
          isAuto &&
          (group?.["include-all"] || group?.["include-all-proxies"]) &&
          !group["exclude-filter"]
        ) {
          group["exclude-filter"] = HIGH_RATE_EXCLUDE_REGEX;
        }
      }

      // 3. Build non-empty regional url-test groups and an Auto-Fallback group
      const existingGroupNames = new Set(groups.map((g) => g?.name).filter(Boolean));
      const createdRegions = [];

      for (const region of REGIONS) {
        if (existingGroupNames.has(region.name)) continue;
        const matched = lowRateNames.filter((name) => matchesRegion(name, region));
        if (matched.length > 0) {
          createdRegions.push({
            name: region.name,
            type: "url-test",
            url: TEST_URL,
            interval: 300,
            tolerance: 50,
            lazy: true,
            proxies: matched,
          });
        }
      }

      if (createdRegions.length > 0) {
        const regionNames = createdRegions.map((g) => g.name);
        const additions = [];
        if (!existingGroupNames.has("Auto-Fallback")) {
          additions.push({
            name: "Auto-Fallback",
            type: "fallback",
            url: TEST_URL,
            interval: 300,
            lazy: true,
            proxies: regionNames,
          });
        }
        additions.push(...createdRegions);

        const addedNames = additions.map((g) => g.name);
        for (const group of groups) {
          if (group?.name === "Proxies" && Array.isArray(group.proxies)) {
            group.proxies = [...addedNames, ...group.proxies];
          }
        }
        config["proxy-groups"] = [...groups, ...additions];
      } else {
        config["proxy-groups"] = groups;
      }

      return config;
  },
});
