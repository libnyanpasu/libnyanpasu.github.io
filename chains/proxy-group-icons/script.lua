local QURE = 'https://raw.githubusercontent.com/Koolson/Qure/master/IconSet/Color'
local FLAG = 'https://raw.githubusercontent.com/HatScripts/circle-flags/gh-pages/flags'

local function has_sub(s, sub)
  return string.find(s, sub, 1, true) ~= nil
end

local function has_code(lower, code)
  return string.find(' ' .. lower .. ' ', '[^a-z]' .. code .. '[^a-z]') ~= nil
end

local RULES = {
  {
    match = function(_raw, lower)
      return has_sub(lower, 'openai') or has_sub(lower, 'chatgpt') or has_sub(lower, 'claude') or has_code(lower, 'ai')
    end,
    icon = QURE .. '/ChatGPT.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'telegram') or has_sub(raw, '电报') or has_code(lower, 'tg')
    end,
    icon = QURE .. '/Telegram.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'youtube') or has_sub(raw, '油管')
    end,
    icon = QURE .. '/YouTube.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'netflix') or has_sub(raw, '奈飞')
    end,
    icon = QURE .. '/Netflix.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'disney') or has_sub(raw, '迪士尼')
    end,
    icon = QURE .. '/Disney%2B.png',
  },
  {
    match = function(_raw, lower)
      return has_sub(lower, 'spotify')
    end,
    icon = QURE .. '/Spotify.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'apple') or has_sub(raw, '苹果')
    end,
    icon = QURE .. '/Apple.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'microsoft') or has_sub(raw, '微软')
    end,
    icon = QURE .. '/Microsoft.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'google') or has_sub(raw, '谷歌')
    end,
    icon = QURE .. '/Google.png',
  },
  {
    match = function(_raw, lower)
      return has_sub(lower, 'github')
    end,
    icon = QURE .. '/GitHub.png',
  },
  {
    match = function(_raw, lower)
      return has_sub(lower, 'steam')
    end,
    icon = QURE .. '/Steam.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'bilibili') or has_sub(raw, '哔哩')
    end,
    icon = QURE .. '/bilibili.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'bahamut') or has_sub(raw, '巴哈')
    end,
    icon = QURE .. '/Bahamut.png',
  },
  {
    match = function(_raw, lower)
      return has_sub(lower, 'paypal')
    end,
    icon = QURE .. '/PayPal.png',
  },
  {
    match = function(raw, lower)
      return has_sub(raw, '香港')
        or has_sub(raw, '🇭🇰')
        or has_sub(lower, 'hong kong')
        or has_sub(lower, 'hongkong')
        or has_code(lower, 'hk')
    end,
    icon = FLAG .. '/hk.svg',
  },
  {
    match = function(raw, lower)
      return has_sub(raw, '台湾') or has_sub(raw, '🇹🇼') or has_sub(lower, 'taiwan') or has_code(lower, 'tw')
    end,
    icon = FLAG .. '/tw.svg',
  },
  {
    match = function(raw, lower)
      return has_sub(raw, '日本') or has_sub(raw, '🇯🇵') or has_sub(lower, 'japan') or has_code(lower, 'jp')
    end,
    icon = FLAG .. '/jp.svg',
  },
  {
    match = function(raw, lower)
      return has_sub(raw, '新加坡')
        or has_sub(raw, '狮城')
        or has_sub(raw, '🇸🇬')
        or has_sub(lower, 'singapore')
        or has_code(lower, 'sg')
    end,
    icon = FLAG .. '/sg.svg',
  },
  {
    match = function(raw, lower)
      return has_sub(raw, '美国') or has_sub(raw, '🇺🇸') or has_sub(lower, 'united states') or has_code(lower, 'us')
    end,
    icon = FLAG .. '/us.svg',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'fallback') or has_sub(raw, '故障转移')
    end,
    icon = QURE .. '/Available.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'auto') or has_sub(raw, '自动') or has_sub(raw, '延迟')
    end,
    icon = QURE .. '/Auto.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'final') or has_sub(raw, '漏网之鱼')
    end,
    icon = QURE .. '/Final.png',
  },
  {
    match = function(raw, lower)
      return has_sub(lower, 'proxies') or has_sub(lower, 'proxy') or has_sub(raw, '节点选择')
    end,
    icon = QURE .. '/Global.png',
  },
}

if type(config['proxy-groups']) == 'table' then
  for _, group in ipairs(config['proxy-groups']) do
    if type(group) == 'table' and group.icon == nil then
      local raw = tostring(group.name or '')
      local lower = string.lower(raw)
      for _, rule in ipairs(RULES) do
        if rule.match(raw, lower) then
          group.icon = rule.icon
          break
        end
      end
    end
  end
end

return config
