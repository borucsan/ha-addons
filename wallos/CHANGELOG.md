## 6.1.0-1

- Updated Wallos to version 6.1.0 (5.11.3–5.13.1: security fixes; 6.0.0: data export/import, expanded API, 2FA endpoint; 6.0.1: scheduled jobs run once in Docker; 6.1.0: proxy handling fixes).
- **Breaking change in 6.0.0:** importing data replaces what the account has, with a warning first. Back up the add-on before upgrading.

## 5.11.2-1

- Updated Wallos to version 5.11.2 (5.10.3–5.10.4 XSS fixes, 5.11.0 colored folders, mark/unmark paid, second exchange-rate provider, instance-level notification servers, pay-period statistics, 5.11.2 subscription frequency validation).

## 5.10.2-1

- Updated Wallos to version 5.10.2 (push notifications, several categories and payers per subscription, bulk actions, PHP 8.3.36 security rebuild, IPv4-only nginx fallback).

## 5.7.1-1

- Updated Wallos to version 5.7.1 (v5 UI overhaul, statistics, Markdown notes).

## 4.9.3-1

- Updated Wallos to version 4.9.3.

## 4.8.2-1

- Updated Wallos to version 4.8.2.
- moved to wallos versioning

## 1.4.0

- Fixed persistent storage: corrected addon_config mount path to `/config` (HA Supervisor maps `addon_config` to `/config` inside the container, not `/addon_config`).

## 1.3.0

- Fixed incorrect addon_config mount path: `/addon_configs/wallos` → `/addon_config` (correct HA Supervisor path inside container).

## 1.2.0

- Fixed data loss on update: replaced non-functional S6 cont-init.d script with a proper startup wrapper that persists database and logos to addon_config before launching Wallos.

## 1.1.0

- Updated Wallos to version 4.7.3.

## 1.0.0

- Initial release - added Wallos: Open-Source Personal Subscription Tracker version 4.6.2 for Home Assistant.
