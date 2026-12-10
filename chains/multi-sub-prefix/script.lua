-- Change this prefix per contributor subscription (e.g., "[Primary] " or "[Backup] ")
local config = ctx.config
local PREFIX = ctx.storage.get('prefix', { scope = 'profile' })
  or ctx.storage.get('prefix')
  or "[Primary] "

local function trim(s)
  return (string.gsub(s, '^%s*(.-)%s*$', '%1'))
end

local function starts_with(s, prefix)
  return string.sub(s, 1, #prefix) == prefix
end

if type(config.proxies) ~= 'table' or #config.proxies == 0 then
  return config
end

local counts = {}
local rename_map = {}

-- 1. Prefix and deduplicate every proxy node name
for _, proxy in ipairs(config.proxies) do
  local old_name = trim(tostring(proxy and proxy.name or ''))
  if old_name ~= '' then
    local base_name = starts_with(old_name, PREFIX) and old_name or (PREFIX .. old_name)
    local seen = (counts[base_name] or 0) + 1
    counts[base_name] = seen

    local new_name = seen == 1 and base_name or string.format('%s #%d', base_name, seen)
    proxy.name = new_name
    if rename_map[old_name] == nil then
      rename_map[old_name] = new_name
    end
  end
end

-- 2. Keep dialer-proxy references in sync
for _, proxy in ipairs(config.proxies) do
  local dialer = proxy and proxy['dialer-proxy']
  if type(dialer) == 'string' and rename_map[dialer] ~= nil then
    proxy['dialer-proxy'] = rename_map[dialer]
  end
end

-- 3. Keep internal proxy-groups references valid when activated standalone
if type(config['proxy-groups']) == 'table' then
  for _, group in ipairs(config['proxy-groups']) do
    if type(group and group.proxies) == 'table' then
      local updated = {}
      for _, name in ipairs(group.proxies) do
        table.insert(updated, rename_map[name] or name)
      end
      group.proxies = updated
    end
  end
end

return ctx.config
