# Home Assistant Add-on: Koffan MCP Server

This add-on gives AI assistants access to your [Koffan](https://github.com/PanSalut/Koffan) shopping lists over the [Model Context Protocol](https://modelcontextprotocol.io/). Clients (Claude, LobeHub, Cursor, …) connect to a native **Streamable HTTP** endpoint on a host port, not through Home Assistant ingress — MCP clients cannot log in to Home Assistant.

[koffan-mcp](https://github.com/dfalling/koffan-mcp) is a thin, stateless wrapper over Koffan's REST API (`/api/v1`) written in TypeScript/Bun. It serves Streamable HTTP natively (fresh server and transport per request, JSON responses, no sessions), so unlike the Karakeep MCP add-on it needs no supergateway bridge. Upstream only publishes an amd64-only image, so this add-on builds the server from source at a pinned upstream commit in the `Dockerfile` (multi-arch); no download happens at startup.

## Available tools

- **`get_lists`** — all lists with item and checked counts.
- **`get_list`** — a list's sections and items (unchecked only unless `include_checked`).
- **`add_items`** — batch add with quantity, note and section. Without a section, uses the item's section from Koffan's history, else "Other". Never duplicates: re-adding unchecks a bought item or updates quantity/note.
- **`check_items`** — mark items bought or not (sets the state; Koffan itself only toggles).
- **`update_item`** — rename, change quantity or note, move to another section.
- **`remove_items`** — delete items.
- **`clear_checked`** — delete all bought items from a list.

A list can be named (case-insensitive, or a unique part of the name) or omitted when there is only one. Koffan workspaces (`MULTI_USER`) are not handled: the tools see the workspace in Koffan's `API_WORKSPACE_ID` (default 1).

## Configuration

1. **Koffan URL** — the address of your Koffan instance reachable from Home Assistant, without a trailing slash. The default, `http://koffan:8080`, assumes the [Koffan add-on](../koffan) from this repository on the same Home Assistant host (add-ons reach each other by slug on the Supervisor network). If Koffan runs elsewhere, set its LAN URL, e.g. `http://192.168.1.10:3000`.
2. **Koffan API token** — not an add-on option: it is part of the client URL (see below). It is the same `API_TOKEN` configured in Koffan itself (in the Koffan add-on: the `api_token` option). Koffan's API stays disabled (requests fail) until a token is set there. Generate one with `openssl rand -hex 32` if you have not already.

The add-on starts immediately; if Koffan is unreachable, requests answer `502 Shopping list unavailable` until it is back — no restart needed.

## Connecting a client

- **URL:** `http://<Home Assistant IP>:8767/mcp/<Koffan API token>`
- **Transport:** Streamable HTTP
- **Authentication:** none (no header) — the token segment in the URL is the credential; upstream passes it to Koffan as its bearer token and answers `404` for a wrong token.

Example (Claude): Settings → Connectors → Add custom connector → URL `http://<Home Assistant IP>:8767/mcp/<token>`.

### LobeHub

**Settings** → **Plugins** (or **Skills**) → **Add custom plugin** → **MCP**, choose **Streamable HTTP** and enter the URL above, with no authentication header.

Newer LobeHub versions block server-side MCP connections to private IP addresses with an error like `The MCP server address resolves to a private ... IP address`. On a **self-hosted** LobeHub, allow the Home Assistant IP and restart LobeHub:

```
SSRF_ALLOW_PRIVATE_IP_ADDRESS=0
SSRF_ALLOW_IP_ADDRESS_LIST=192.168.1.10
```

`SSRF_ALLOW_IP_ADDRESS_LIST` takes comma-separated **IP addresses** (not hostnames); replace the example with your Home Assistant IP. Setting `SSRF_ALLOW_PRIVATE_IP_ADDRESS=1` allows all private IPs but disables SSRF protection entirely, so the allowlist is safer.

If you use **hosted LobeHub** (or claude.ai), it cannot reach your LAN: publish the endpoint behind a trusted HTTPS reverse proxy or tunnel instead, exposing only `/mcp/*`, and keep Koffan's own `/api/v1` off the public internet — the token in the URL would otherwise also work there.

## Security

**The URL is the credential.** Anyone who knows `http://<Home Assistant IP>:8767/mcp/<token>` can read and change every list the Koffan API token can access, which is effectively everything. Keep port 8767 inside your local network; do not forward it to the internet. Treat URLs containing the token as secrets (they leak into client configs and access logs — redact them). Changing Koffan's `API_TOKEN` immediately invalidates old URLs. The gateway also answers `GET /health` without a token; it reports this server only, not Koffan.

## Troubleshooting

- **`404` on connect** — the token segment is wrong, or Koffan's API is disabled: set `api_token` in the Koffan add-on options and restart Koffan. The add-on log shows `Koffan's API is off: set API_TOKEN` in that case.
- **`502 Shopping list unavailable`** — this add-on cannot reach Koffan at the configured **Koffan URL**; check the address/port and that Koffan is running.
- **Tools fail with API errors** — the token was accepted but a call was rejected by Koffan; ask the assistant to call `get_list` and check item ids, or check the Koffan add-on log.

## Disclaimer

The MCP server ([`dfalling/koffan-mcp`](https://github.com/dfalling/koffan-mcp)) is licensed **MIT**; it is an unofficial community project, not affiliated with Koffan. The add-on adds Home Assistant option handling and builds upstream from source for multi-arch support.
