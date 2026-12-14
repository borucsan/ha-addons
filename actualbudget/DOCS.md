# Home Assistant Add-on: Actual Budget

> **This add-on is deprecated** and is no longer maintained. Install the actively maintained [Home Assistant Community Apps](https://github.com/hassio-addons/repository) version instead: add the repository URL `https://github.com/hassio-addons/repository` in **Settings → Add-ons → Add-on store → Repositories** and install **Actual Budget** from there.

Actual Budget is a local-first personal finance app available directly in Home Assistant.

## How to use

1. Install the add-on.
2. (Optional) Set `timezone` in add-on configuration, for example `Europe/Warsaw`.
3. Start the add-on.
4. Open Actual Budget from the add-on page using **Open Web UI**.
5. On first launch, create a new budget file or import an existing one.

## Notes

- The add-on uses ingress by default.
- Budget data is stored in the addon_config directory and persists across restarts and updates.
