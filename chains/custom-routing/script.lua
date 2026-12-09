-- 1. Prepend dedicated groups for AI services and PCDN / ad blocking.
-- Replace "Proxies" with your subscription's main proxy group name if needed.
local extra_groups = {
  {
    name = 'AI-Services',
    type = 'select',
    url = 'https://chatgpt.com',
    ['expected-status'] = '200',
    proxies = { 'Proxies', 'DIRECT' },
  },
  {
    name = 'Ad-Block',
    type = 'select',
    proxies = { 'REJECT', 'DIRECT' },
  },
}

-- 2. Prepend high-priority rules before the subscription's own rules and MATCH.
local extra_rules = {
  'PROCESS-NAME,qbittorrent.exe,DIRECT',
  'PROCESS-NAME,qBittorrent,DIRECT',
  'PROCESS-NAME,aria2c.exe,DIRECT',
  'PROCESS-NAME,aria2c,DIRECT',
  'PROCESS-NAME,steam.exe,DIRECT',
  'DOMAIN-SUFFIX,pcdn.bilivideo.cn,Ad-Block',
  'DOMAIN-SUFFIX,mcdn.bilivideo.cn,Ad-Block',
  'DOMAIN-KEYWORD,pcdn,Ad-Block',
  'DOMAIN-SUFFIX,anthropic.com,AI-Services',
  'DOMAIN-SUFFIX,claude.ai,AI-Services',
  'DOMAIN-SUFFIX,openai.com,AI-Services',
  'DOMAIN-SUFFIX,chatgpt.com,AI-Services',
  'DOMAIN-SUFFIX,gemini.google.com,AI-Services',
  'DOMAIN-SUFFIX,cn,DIRECT',
  'IP-CIDR,192.168.0.0/16,DIRECT,no-resolve',
  'IP-CIDR,10.0.0.0/8,DIRECT,no-resolve',
}

if type(config['proxy-groups']) == 'table' then
  local merged_groups = {}
  for _, g in ipairs(extra_groups) do
    table.insert(merged_groups, g)
  end
  for _, g in ipairs(config['proxy-groups']) do
    table.insert(merged_groups, g)
  end
  config['proxy-groups'] = merged_groups
end

if type(config.rules) == 'table' then
  local merged_rules = {}
  for _, r in ipairs(extra_rules) do
    table.insert(merged_rules, r)
  end
  for _, r in ipairs(config.rules) do
    table.insert(merged_rules, r)
  end
  config.rules = merged_rules
end

return config
