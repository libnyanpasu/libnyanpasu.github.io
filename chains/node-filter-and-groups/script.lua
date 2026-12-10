local config = ctx.config
local MAX_MULTIPLIER = ctx.storage.get('max_multiplier', { scope = 'profile' }) or ctx.storage.get('max_multiplier') or 1.5
local TEST_URL = 'https://www.gstatic.com/generate_204'
local HIGH_RATE_EXCLUDE_REGEX = '(?i)([2-9]|[1-9][0-9]+)(\\.[0-9]+)?\\s*([x×✕✖]|倍)'

local DUMMY_KEYWORDS = {
  '剩余流量',
  '套餐到期',
  '过期时间',
  '官网',
  '网址',
  '重置',
  'traffic',
  'expire',
  'website',
}

local REGIONS = {
  { name = 'Auto-HK', keywords = { '香港', '🇭🇰', 'hong kong', 'hongkong' }, code = 'hk' },
  { name = 'Auto-TW', keywords = { '台湾', '台北', '🇹🇼', 'taiwan' }, code = 'tw' },
  { name = 'Auto-JP', keywords = { '日本', '东京', '大阪', '🇯🇵', 'japan' }, code = 'jp' },
  { name = 'Auto-SG', keywords = { '新加坡', '狮城', '🇸🇬', 'singapore' }, code = 'sg' },
  { name = 'Auto-US', keywords = { '美国', '洛杉矶', '硅谷', '🇺🇸', 'united states', 'america' }, code = 'us' },
}

local function is_dummy_node(name)
  local lower = string.lower(name)
  for _, kw in ipairs(DUMMY_KEYWORDS) do
    if string.find(lower, kw, 1, true) ~= nil then
      return true
    end
  end
  return false
end

local function parse_multiplier(name)
  -- Match patterns like "2x", "2.5X", "×3", "3倍", "1.5倍率" without matching words like "v2ray"
  local padded = ' ' .. name .. ' '
  for prev, num, tail in string.gmatch(padded, '([^a-zA-Z0-9])(%d+%.?%d*)%s*([xX][^a-zA-Z])') do
    if prev and tail then
      return tonumber(num) or 1.0
    end
  end
  for _, marker in ipairs({ '×', '✕', '✖', '倍' }) do
    local s = string.match(padded, '[^a-zA-Z0-9](%d+%.?%d*)%s*' .. marker)
    if s then
      return tonumber(s) or 1.0
    end
    local p = string.match(padded, marker .. '%s*(%d+%.?%d*)[^0-9%.]')
    if p then
      return tonumber(p) or 1.0
    end
  end
  local px = string.match(padded, '[^a-zA-Z][xX]%s*(%d+%.?%d*)[^0-9%.]')
  if px then
    return tonumber(px) or 1.0
  end
  return 1.0
end

local function matches_region(name, region)
  local lower = string.lower(name)
  for _, kw in ipairs(region.keywords) do
    if string.find(lower, kw, 1, true) ~= nil then
      return true
    end
  end
  local padded = ' ' .. lower .. ' '
  return string.find(padded, '[^a-z]' .. region.code .. '[^a-z]') ~= nil
end

if type(config.proxies) ~= 'table' or #config.proxies == 0 then
  return config
end

-- 1. Remove dummy info nodes from top-level proxies
local removed_dummy = {}
local valid_proxies = {}
local high_rate_names = {}
local low_rate_names = {}

for _, proxy in ipairs(config.proxies) do
  local name = tostring(proxy and proxy.name or '')
  if name == '' or is_dummy_node(name) then
    if name ~= '' then
      removed_dummy[name] = true
    end
  else
    table.insert(valid_proxies, proxy)
    if parse_multiplier(name) > MAX_MULTIPLIER then
      high_rate_names[name] = true
    else
      table.insert(low_rate_names, name)
    end
  end
end
config.proxies = valid_proxies

local groups = type(config['proxy-groups']) == 'table' and config['proxy-groups'] or {}
local auto_types = {
  ['url-test'] = true,
  ['fallback'] = true,
  ['load-balance'] = true,
}

-- 2. Clean stale dummy references and exclude high-rate nodes from auto groups
for _, group in ipairs(groups) do
  local is_auto = auto_types[group and group.type or ''] == true
  if type(group and group.proxies) == 'table' then
    local cleaned = {}
    local rate_filtered = {}
    for _, p in ipairs(group.proxies) do
      if not removed_dummy[p] then
        table.insert(cleaned, p)
        if not (is_auto and high_rate_names[p]) then
          table.insert(rate_filtered, p)
        end
      end
    end
    if #rate_filtered > 0 or group['include-all'] or group['include-all-proxies'] or group.use then
      group.proxies = rate_filtered
    elseif #cleaned > 0 then
      group.proxies = cleaned
    end
  end
  if is_auto and (group['include-all'] or group['include-all-proxies']) and not group['exclude-filter'] then
    group['exclude-filter'] = HIGH_RATE_EXCLUDE_REGEX
  end
end

-- 3. Build non-empty regional url-test groups and an Auto-Fallback group
local existing_group_names = {}
for _, g in ipairs(groups) do
  if g and g.name then
    existing_group_names[g.name] = true
  end
end

local created_regions = {}
for _, region in ipairs(REGIONS) do
  if not existing_group_names[region.name] then
    local matched = {}
    for _, name in ipairs(low_rate_names) do
      if matches_region(name, region) then
        table.insert(matched, name)
      end
    end
    if #matched > 0 then
      table.insert(created_regions, {
        name = region.name,
        type = 'url-test',
        url = TEST_URL,
        interval = 300,
        tolerance = 50,
        lazy = true,
        proxies = matched,
      })
    end
  end
end

if #created_regions > 0 then
  local region_names = {}
  for _, g in ipairs(created_regions) do
    table.insert(region_names, g.name)
  end

  local additions = {}
  if not existing_group_names['Auto-Fallback'] then
    table.insert(additions, {
      name = 'Auto-Fallback',
      type = 'fallback',
      url = TEST_URL,
      interval = 300,
      lazy = true,
      proxies = region_names,
    })
  end
  for _, g in ipairs(created_regions) do
    table.insert(additions, g)
  end

  local added_names = {}
  for _, g in ipairs(additions) do
    table.insert(added_names, g.name)
  end

  for _, group in ipairs(groups) do
    if group and group.name == 'Proxies' and type(group.proxies) == 'table' then
      local next_list = {}
      for _, n in ipairs(added_names) do
        table.insert(next_list, n)
      end
      for _, n in ipairs(group.proxies) do
        table.insert(next_list, n)
      end
      group.proxies = next_list
    end
  end

  for _, g in ipairs(additions) do
    table.insert(groups, g)
  end
end

config['proxy-groups'] = groups
return ctx.config
