---
title: "Node Cleanup, Multiplier Filter & Auto Groups"
description: "Copy-ready JavaScript and Lua transform that drops notice nodes, excludes high-multiplier nodes, and builds regional auto-select groups."
order: 4
---

Cleans subscription node lists and builds low-multiplier regional auto-select groups:

1. **Drops notice nodes** (remaining traffic, expiry date, website entries) from `proxies` and removes stale references from `proxy-groups`.
2. **Excludes high-multiplier nodes** (above `1.5x` by default, matching `2x`, `5X`, `×3`, `2倍率`, etc.) from `url-test`, `fallback`, and `load-balance` groups, and adds `exclude-filter` to groups using `include-all` (see [Pipeline Precedence and Debugging](/features/pipeline-and-debugging/#built-in-compatibility-scripts-and-include-all-expansion-)).
3. **Creates regional `url-test` groups** (`Auto-HK`, `Auto-TW`, `Auto-JP`, `Auto-SG`, `Auto-US`) only for regions with matching low-multiplier nodes, bundles them into `Auto-Fallback`, and appends them to `Proxies` when present.

Ships in **JavaScript** and **Lua**. `exclude-filter` on `include-all` groups requires a supporting core (such as Mihomo); see [Cores, Control Channel, and Runtime Fields](/networking/cores-and-runtime/).

## Configure multiplier cap and check interval

In the JavaScript `defineTransform` variant, click **Configure Options** to adjust **Max Auto-Group Multiplier**, **Health-Check Interval**, and **Latency Health-Check URL** (stored in `profiles.yaml`). Both JavaScript and Lua also read per-subscription `"max_multiplier"` overrides from **Manage Script Storage** (`profile` scope).
