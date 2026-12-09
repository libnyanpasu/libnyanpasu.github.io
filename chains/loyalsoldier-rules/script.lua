local providers = {
  { 'reject', 'domain', 'reject.txt', './ruleset/reject.yaml' },
  { 'icloud', 'domain', 'icloud.txt', './ruleset/icloud.yaml' },
  { 'apple', 'domain', 'apple.txt', './ruleset/apple.yaml' },
  { 'google', 'domain', 'google.txt', './ruleset/google.yaml' },
  { 'proxy', 'domain', 'proxy.txt', './ruleset/proxy.yaml' },
  { 'direct', 'domain', 'direct.txt', './ruleset/direct.yaml' },
  { 'private', 'domain', 'private.txt', './ruleset/private.yaml' },
  { 'gfw', 'domain', 'gfw.txt', './ruleset/gfw.yaml' },
  { 'greatfire', 'domain', 'greatfire.txt', './ruleset/greatfire.yaml' },
  { 'tld-not-cn', 'domain', 'tld-not-cn.txt', './ruleset/tld-not-cn.yaml' },
  { 'telegramcidr', 'ipcidr', 'telegramcidr.txt', './ruleset/telegramcidr.yaml' },
  { 'cncidr', 'ipcidr', 'cncidr.txt', './ruleset/cncidr.yaml' },
  { 'lancidr', 'ipcidr', 'lancidr.txt', './ruleset/lancidr.yaml' },
  { 'applications', 'classical', 'applications.txt', './ruleset/applications.yaml' },
}

if type(config['rule-providers']) ~= 'table' then
  config['rule-providers'] = {}
end

local base_url = 'https://cdn.jsdelivr.net/gh/Loyalsoldier/clash-rules@release/'
for _, p in ipairs(providers) do
  config['rule-providers'][p[1]] = {
    type = 'http',
    behavior = p[2],
    url = base_url .. p[3],
    path = p[4],
    interval = 86400,
  }
end

local extra_rules = {
  'RULE-SET,applications,DIRECT',
  'DOMAIN,clash.razord.top,DIRECT',
  'DOMAIN,yacd.haishan.me,DIRECT',
  'RULE-SET,private,DIRECT',
  'RULE-SET,reject,REJECT',
  'RULE-SET,icloud,DIRECT',
  'RULE-SET,apple,DIRECT',
  'RULE-SET,google,Proxies',
  'RULE-SET,proxy,Proxies',
  'RULE-SET,gfw,Proxies',
  'RULE-SET,greatfire,Proxies',
  'RULE-SET,tld-not-cn,Proxies',
  'RULE-SET,direct,DIRECT',
  'RULE-SET,lancidr,DIRECT,no-resolve',
  'RULE-SET,cncidr,DIRECT,no-resolve',
  'RULE-SET,telegramcidr,Proxies,no-resolve',
  'GEOIP,LAN,DIRECT,no-resolve',
  'GEOIP,CN,DIRECT,no-resolve',
}

if type(config.rules) == 'table' then
  local merged = {}
  for _, r in ipairs(extra_rules) do
    table.insert(merged, r)
  end
  for _, r in ipairs(config.rules) do
    table.insert(merged, r)
  end
  config.rules = merged
end

return config
