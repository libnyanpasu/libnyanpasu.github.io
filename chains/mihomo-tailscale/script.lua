-- 1. Add Mihomo native Tailscale node
local tailscale = {
  name = 'Tailscale',
  type = 'tailscale',
  hostname = 'nyanpasu-tailscale',
  -- ['auth-key'] = 'tskey-auth-xxxxxxxxxxxx',
  ['state-dir'] = 'nyanpasu-ts-state',
  -- ['accept-routes'] = true,
  udp = true,
  -- ['control-url'] = 'https://controlplane.tailscale.com',
  -- ephemeral = false,
  -- ['exit-node'] = '',
}

-- 2. Add selector group
local group = {
  name = 'Home-Tailscale',
  type = 'select',
  proxies = { 'Tailscale', 'DIRECT' },
}

-- 3. Prepend Tailnet and optional home LAN subnet rules
local extra_rules = {
  'IP-CIDR,100.64.0.0/10,Home-Tailscale,no-resolve',
  -- 'IP-CIDR,192.168.1.0/24,Home-Tailscale,no-resolve',
  'IP-CIDR6,fd7a:115c:a1e0::/48,Home-Tailscale,no-resolve',
  'DOMAIN-SUFFIX,ts.net,Home-Tailscale',
}

if type(config.proxies) == 'table' then
  local next_proxies = { tailscale }
  for _, p in ipairs(config.proxies) do
    table.insert(next_proxies, p)
  end
  config.proxies = next_proxies
end

if type(config['proxy-groups']) == 'table' then
  local next_groups = { group }
  for _, g in ipairs(config['proxy-groups']) do
    table.insert(next_groups, g)
  end
  config['proxy-groups'] = next_groups
end

if type(config.rules) == 'table' then
  local next_rules = {}
  for _, r in ipairs(extra_rules) do
    table.insert(next_rules, r)
  end
  for _, r in ipairs(config.rules) do
    table.insert(next_rules, r)
  end
  config.rules = next_rules
end

-- 4. Route MagicDNS lookups through the Tailscale node
if type(config.dns) ~= 'table' then
  config.dns = {}
end
if type(config.dns['nameserver-policy']) ~= 'table' then
  config.dns['nameserver-policy'] = {}
end
config.dns['nameserver-policy']['+.ts.net'] = '100.100.100.100#Tailscale'

return config
