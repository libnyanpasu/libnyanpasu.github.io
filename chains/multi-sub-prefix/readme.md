---
title: "Multi-Subscription Prefix & Deduplication"
description: "Copy-ready scoped transform that prefixes and deduplicates node names so multiple subscriptions in a Composition profile do not collide."
order: 5
---

Designed as a **scoped transform** for individual subscriptions that need consistent prefixed node names across both standalone activation and a Clash Nyanpasu 2.0 [Composition profile](/features/profiles-and-subscriptions/#combine-multiple-subscriptions-with-composition-profiles-).

> **Tip: Native Composition prefixes require no script.** If you only want to prefix and deduplicate a contributor's nodes inside a Composition, open the Composition's detail page and use **Members → Edit prefix** and **Duplicate names** (`Rename` or `Drop`) instead. Use this script transform when a single subscription contains internal duplicate names of its own, or when you also activate that subscription standalone and need its internal `proxy-groups` and `dialer-proxy` references rewritten in sync.

When merging multiple subscriptions that both name their nodes `HK 01` or `US 01`, duplicate names collide in the core. Attach a copy of this transform to each contributor profile (changing `PREFIX` to `"[Primary] "` or `"[Backup] "`):

1. Prepends `PREFIX` to every proxy node in `proxies` (skipping nodes that already start with `PREFIX`).
2. Appends `#2`, `#3`, and so on if the same subscription contains duplicate node names internally.
3. Updates matching references inside the profile's own `proxy-groups` and `dialer-proxy` fields so the subscription remains valid even when activated on its own.

Because renaming requires building a dynamic lookup map across `proxies` and `proxy-groups`, this example ships in **JavaScript** and **Lua**, and works across all supported cores.

## Customize the prefix without editing code

- **Configure Options (`defineTransform` JSON Schema)**: On the JavaScript transform card, click **Configure Options** to change **Default Node Prefix** (defaults to `[Primary] `) visually in `profiles.yaml`.
- **Per-subscription override (`ctx.storage` profile scope)**: To reuse **one** transform across multiple contributor subscriptions in a Composition, open **Manage Script Storage**, switch to **Profile Scope**, pick each subscription, and set string key `"prefix"` (for example `"[Backup] "`). Both the JavaScript (`ctx.storage`) and Lua (`ctx.storage`) variants check `"profile"` scope before falling back to the default prefix.
