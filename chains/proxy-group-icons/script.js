const QURE = "https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color";
const FLAG = "https://raw.githubusercontent.com/HatScripts/circle-flags/gh-pages/flags";

function hasCode(lower, code) {
  return new RegExp(`(?:^|[^a-z])${code}(?:[^a-z]|$)`).test(lower);
}

const RULES = [
  {
    match: (raw, lower) =>
      lower.includes("openai") ||
      lower.includes("chatgpt") ||
      lower.includes("claude") ||
      hasCode(lower, "ai"),
    icon: `${QURE}/ChatGPT.png`,
  },
  {
    match: (raw, lower) =>
      lower.includes("telegram") || raw.includes("电报") || hasCode(lower, "tg"),
    icon: `${QURE}/Telegram.png`,
  },
  {
    match: (raw, lower) => lower.includes("youtube") || raw.includes("油管"),
    icon: `${QURE}/YouTube.png`,
  },
  {
    match: (raw, lower) => lower.includes("netflix") || raw.includes("奈飞"),
    icon: `${QURE}/Netflix.png`,
  },
  {
    match: (raw, lower) => lower.includes("disney") || raw.includes("迪士尼"),
    icon: `${QURE}/Disney%2B.png`,
  },
  {
    match: (_raw, lower) => lower.includes("spotify"),
    icon: `${QURE}/Spotify.png`,
  },
  {
    match: (raw, lower) => lower.includes("apple") || raw.includes("苹果"),
    icon: `${QURE}/Apple.png`,
  },
  {
    match: (raw, lower) => lower.includes("microsoft") || raw.includes("微软"),
    icon: `${QURE}/Microsoft.png`,
  },
  {
    match: (raw, lower) => lower.includes("google") || raw.includes("谷歌"),
    icon: `${QURE}/Google.png`,
  },
  {
    match: (_raw, lower) => lower.includes("github"),
    icon: `${QURE}/GitHub.png`,
  },
  {
    match: (_raw, lower) => lower.includes("steam"),
    icon: `${QURE}/Steam.png`,
  },
  {
    match: (raw, lower) => lower.includes("bilibili") || raw.includes("哔哩"),
    icon: `${QURE}/bilibili.png`,
  },
  {
    match: (raw, lower) => lower.includes("bahamut") || raw.includes("巴哈"),
    icon: `${QURE}/Bahamut.png`,
  },
  {
    match: (_raw, lower) => lower.includes("paypal"),
    icon: `${QURE}/PayPal.png`,
  },
  {
    match: (raw, lower) =>
      raw.includes("香港") ||
      raw.includes("🇭🇰") ||
      lower.includes("hong kong") ||
      lower.includes("hongkong") ||
      hasCode(lower, "hk"),
    icon: `${FLAG}/hk.svg`,
  },
  {
    match: (raw, lower) =>
      raw.includes("台湾") ||
      raw.includes("🇹🇼") ||
      lower.includes("taiwan") ||
      hasCode(lower, "tw"),
    icon: `${FLAG}/tw.svg`,
  },
  {
    match: (raw, lower) =>
      raw.includes("日本") || raw.includes("🇯🇵") || lower.includes("japan") || hasCode(lower, "jp"),
    icon: `${FLAG}/jp.svg`,
  },
  {
    match: (raw, lower) =>
      raw.includes("新加坡") ||
      raw.includes("狮城") ||
      raw.includes("🇸🇬") ||
      lower.includes("singapore") ||
      hasCode(lower, "sg"),
    icon: `${FLAG}/sg.svg`,
  },
  {
    match: (raw, lower) =>
      raw.includes("美国") ||
      raw.includes("🇺🇸") ||
      lower.includes("united states") ||
      hasCode(lower, "us"),
    icon: `${FLAG}/us.svg`,
  },
  {
    match: (raw, lower) => lower.includes("fallback") || raw.includes("故障转移"),
    icon: `${QURE}/Available.png`,
  },
  {
    match: (raw, lower) => lower.includes("auto") || raw.includes("自动") || raw.includes("延迟"),
    icon: `${QURE}/Auto.png`,
  },
  {
    match: (raw, lower) => lower.includes("final") || raw.includes("漏网之鱼"),
    icon: `${QURE}/Final.png`,
  },
  {
    match: (raw, lower) =>
      lower.includes("proxies") || lower.includes("proxy") || raw.includes("节点选择"),
    icon: `${QURE}/Global.png`,
  },
];

export default function main(config) {
  if (!Array.isArray(config["proxy-groups"])) {
    return config;
  }

  for (const group of config["proxy-groups"]) {
    if (!group || group.icon) continue;
    const raw = String(group.name ?? "");
    const lower = raw.toLowerCase();
    for (const rule of RULES) {
      if (rule.match(raw, lower)) {
        group.icon = rule.icon;
        break;
      }
    }
  }

  return config;
}
