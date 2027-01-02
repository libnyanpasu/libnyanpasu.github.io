---
title: "Multi-Subscription Prefix & Deduplication"
description: "Copy-ready scoped transform that prefixes and deduplicates node names so multiple subscriptions in a Composition profile do not collide."
order: 5
---

Scoped transform for subscriptions that need consistent prefixed node names both standalone and inside a [Composition profile](/features/profiles-and-subscriptions/#combine-multiple-subscriptions-with-composition-profiles-).

> **Tip:** If you only need prefixes inside a Composition, use the Composition's built-in **Members → Edit prefix** and **Duplicate names** (`Rename` or `Drop`) without a script. Use this script when a subscription has internal duplicates of its own, or when you also activate it standalone and need its `proxy-groups` and `dialer-proxy` references rewritten in sync.

Attach a copy to each contributor profile (changing `PREFIX`, for example `"[Primary] "` or `"[Backup] "`):

1. Prepends `PREFIX` to every node in `proxies` (skipping names that already start with `PREFIX`).
2. Appends `#2`, `#3`, etc. for duplicate node names within the same subscription.
3. Rewrites matching references in `proxy-groups` and `dialer-proxy` so standalone activation remains valid.

Ships in **JavaScript** and **Lua** and works across all supported cores.

## Customize the prefix without editing code

- **Configure Options (`defineTransform`)**: On the JavaScript card, click **Configure Options** to edit **Default Node Prefix** (default `[Primary] `, stored in `profiles.yaml`).
- **Per-subscription override (`ctx.storage` profile scope)**: To share one transform across multiple subscriptions, open **Manage Script Storage**, switch to **Profile Scope**, select a subscription, and set string key `"prefix"` (for example `"[Backup] "`). Both JavaScript and Lua check `"profile"` scope before falling back to the default prefix.
