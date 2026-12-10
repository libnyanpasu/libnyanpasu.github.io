local config = ctx.config
-- 1. Inject your static residential IP or self-hosted landing server.
-- Replace server, port, username, and password with your actual credentials.
local exit_node = {
  name = 'Residential-Exit',
  type = 'socks5',
  server = '198.51.100.10',
  port = 1080,
  username = 'your-username',
  password = 'your-password',
  -- tls = false,
  -- ['skip-cert-verify'] = false,
  udp = true,
  ['dialer-proxy'] = 'Chain-Transit',
}

-- 2. Prepend the landing selector group and the transit hop group.
local chain_groups = {
  {
    name = 'Residential-IP',
    type = 'select',
    proxies = { 'Residential-Exit', 'Proxies', 'DIRECT' },
  },
  {
    name = 'Chain-Transit',
    type = 'select',
    proxies = { 'Proxies' },
  },
}

-- 3. Route services that require a clean static / residential exit IP.
local chain_rules = {
  'DOMAIN-SUFFIX,anthropic.com,Residential-IP',
  'DOMAIN-SUFFIX,claude.ai,Residential-IP',
  'DOMAIN-SUFFIX,openai.com,Residential-IP',
  'DOMAIN-SUFFIX,chatgpt.com,Residential-IP',
}

if type(config.proxies) == 'table' then
  local next_proxies = { exit_node }
  for _, p in ipairs(config.proxies) do
    table.insert(next_proxies, p)
  end
  config.proxies = next_proxies
end

if type(config['proxy-groups']) == 'table' then
  local next_groups = {}
  for _, g in ipairs(chain_groups) do
    table.insert(next_groups, g)
  end
  for _, g in ipairs(config['proxy-groups']) do
    table.insert(next_groups, g)
  end
  config['proxy-groups'] = next_groups
end

if type(config.rules) == 'table' then
  local next_rules = {}
  for _, r in ipairs(chain_rules) do
    table.insert(next_rules, r)
  end
  for _, r in ipairs(config.rules) do
    table.insert(next_rules, r)
  end
  config.rules = next_rules
end

return ctx.config
