# Arr MCP Server — Home Assistant Add-on

[![Supports aarch64 Architecture][aarch64-shield]]
[![Supports amd64 Architecture][amd64-shield]]

[aarch64-shield]: https://img.shields.io/badge/aarch64-yes-green.svg
[amd64-shield]: https://img.shields.io/badge/amd64-yes-green.svg

This add-on runs [mcp-arr](https://github.com/aplaceforallmystuff/mcp-arr) over its native MCP **Streamable HTTP** transport, so AI assistants such as LobeHub, Claude and Cursor can search, manage and monitor your [Sonarr](https://sonarr.tv/), [Radarr](https://radarr.video/), [Lidarr](https://lidarr.audio/) and [Prowlarr](https://prowlarr.com/) instances.

Upstream speaks Streamable HTTP natively, so no stdio bridge is needed. `mcp-arr-server` is pinned and installed at build time (Node 24); the first install takes a few minutes.

## Installation

Add the [repository](https://github.com/borucsan/ha-addons) in Home Assistant → **Settings** → **Add-ons** → **Add-on store** → **Repositories**, then install **Arr MCP Server**. Setup and client configuration are described in the **Documentation** tab.
