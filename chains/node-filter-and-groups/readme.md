---
title: "Node Cleanup, Multiplier Filter & Auto Groups"
description: "Copy-ready JavaScript and Lua transform that drops notice nodes, excludes high-multiplier nodes, and builds regional auto-select groups."
order: 4
---

Cleans up noisy subscription node lists and builds low-multiplier regional auto-selection groups automatically:

1. **Drops dummy notice nodes** (such as remaining traffic, expiry date, or provider website entries) from `proxies` and removes stale references from existing `proxy-groups`.
2. **Excludes high-multiplier nodes** (above `1.5x` by default, matching labels like `2x`, `5X`, `×3`, or `2倍率`) from automated `url-test`, `fallback`, and `load-balance` groups—including setting `exclude-filter` on groups that use `include-all` (see [Pipeline Precedence and Debugging](/features/pipeline-and-debugging/#built-in-compatibility-scripts-and-include-all-expansion-)).
3. **Generates regional `url-test` groups** (`Auto-HK`, `Auto-TW`, `Auto-JP`, `Auto-SG`, `Auto-US`) for regions that have at least one low-multiplier node, bundles them into `Auto-Fallback`, and adds them to your `Proxies` selector group when present.

Because this transform scans `proxies` to dynamically construct `proxy-groups` and synchronize references, it is provided in **JavaScript** and **Lua**. Note that `exclude-filter` on `include-all` groups requires a core that supports it (such as Mihomo); see [Cores and configuration compatibility](/networking/cores-and-runtime/).

## Configure multiplier cap and health-check interval visually

With the JavaScript `defineTransform` variant, click **Configure Options** on the transform card to adjust **Max Auto-Group Multiplier**, **Health-Check Interval**, and **Latency Health-Check URL** through a JSON Schema + JSON Forms dialog (persisted in `profiles.yaml`). You can also override `"max_multiplier"` per subscription via **Manage Script Storage** (`profile` scope) in both JavaScript and Lua.
