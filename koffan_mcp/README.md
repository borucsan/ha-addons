# Koffan MCP Server — Home Assistant Add-on

[![Supports aarch64 Architecture][aarch64-shield]]
[![Supports amd64 Architecture][amd64-shield]]

[aarch64-shield]: https://img.shields.io/badge/aarch64-yes-green.svg
[amd64-shield]: https://img.shields.io/badge/amd64-yes-green.svg

This add-on runs [koffan-mcp](https://github.com/dfalling/koffan-mcp), an MCP server for [Koffan](https://github.com/PanSalut/Koffan) shopping lists, over the native **Streamable HTTP** transport, so AI assistants can read lists, add items (filed into the right section), check things off and tidy up.

Upstream serves stateless Streamable HTTP at `/mcp/<Koffan API token>` — the URL path carries Koffan's API token, which upstream validates against Koffan per request. Upstream only publishes an amd64 image, so this add-on builds the server from source at a pinned commit (multi-arch); the first install takes a few minutes.

## Installation

Add the [repository](https://github.com/borucsan/ha-addons) in Home Assistant → **Settings** → **Add-ons** → **Add-on store** → **Repositories**, then install **Koffan MCP Server**. Setup and client configuration are described in the **Documentation** tab.
