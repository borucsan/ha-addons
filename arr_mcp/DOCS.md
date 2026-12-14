# Home Assistant Add-on: Arr MCP Server

This add-on gives AI assistants access to your \*arr media stack — [Sonarr](https://sonarr.tv/), [Radarr](https://radarr.video/), [Lidarr](https://lidarr.audio/) and [Prowlarr](https://prowlarr.com/) — over the [Model Context Protocol](https://modelcontextprotocol.io/). Clients (LobeHub, Claude, Cursor, …) connect to a **Streamable HTTP** endpoint on a host port, not through Home Assistant ingress — MCP clients cannot log in to Home Assistant.

The [mcp-arr](https://github.com/aplaceforallmystuff/mcp-arr) server speaks **Streamable HTTP natively** (`MCP_TRANSPORT=http`), so there is no stdio bridge. Upstream has no authentication of its own, so the add-on runs a thin built-in reverse proxy that enforces the access token in front of the native endpoint. The upstream version is pinned in the `Dockerfile`; the package is installed at build time, so no download is needed at startup.

## Available tools

- **Sonarr** — list/search/add series, episodes and calendar, trigger searches, queue, quality profiles, naming, health, tags.
- **Radarr** — list/search/add movies, calendar, trigger searches, queue, releases, manual import, quality profiles, naming, health, tags.
- **Lidarr** — list/search/add artists, albums and calendar, trigger searches, queue, quality profiles, naming, health, tags.
- **Prowlarr** — list indexers, search across all indexers, test indexer health, statistics.
- **Cross-service** — status of all configured services, unified search, and the generic `search`/`fetch` tools for remote clients.
- **TRaSH Guides** — reference quality profiles, custom formats and naming conventions (works with no \*arr configured).

The server only exposes the tools for the services you configure. With no services configured it still starts and offers the TRaSH Guides and generic `search`/`fetch` tools.

## Configuration

1. **Service URL + API key** (one pair per service you use) — the address of the service reachable from Home Assistant (e.g. `http://192.168.1.10:8989`) and its API key (**Settings → General → Security** in the \*arr app). Leave both blank for services you do not run. Set both together; a URL without its key (or vice versa) stops the add-on.
2. **MCP access token** — a secret clients must send as `Authorization: Bearer <token>`. At least 16 characters; generate one with `openssl rand -hex 32`. The add-on does not start without it.
3. **Read-only mode** (optional) — hide every tool that changes state (searches, refreshes, adds, updates, deletes, release grabs and manual imports).

The add-on starts immediately; if a configured service is unreachable, its tools answer with an API error until it is back — no restart needed. A malformed URL stops the add-on with a clear message in the **Log** tab.

## Connecting a client

- **URL:** `http://<Home Assistant IP>:8768/mcp`
- **Transport:** Streamable HTTP
- **Header:** `Authorization: Bearer <MCP access token>`

### LobeHub

**Settings** → **Plugins** (or **Skills**) → **Add custom plugin** → **MCP**, choose **Streamable HTTP**, enter the URL above and add the `Authorization` header (or pick Bearer Token authentication and paste the token).

## Troubleshooting: LobeHub SSRF protection

Newer LobeHub versions block server-side MCP connections to private IP addresses with an error like `The MCP server address resolves to a private ... IP address`. On a **self-hosted** LobeHub, allow the Home Assistant IP and restart LobeHub:

```
SSRF_ALLOW_PRIVATE_IP_ADDRESS=0
SSRF_ALLOW_IP_ADDRESS_LIST=192.168.1.10
```

`SSRF_ALLOW_IP_ADDRESS_LIST` takes comma-separated **IP addresses** (not hostnames); replace the example with your Home Assistant IP. Setting `SSRF_ALLOW_PRIVATE_IP_ADDRESS=1` allows all private IPs but disables SSRF protection entirely, so the allowlist is safer.

If you use **hosted LobeHub**, it cannot reach your LAN and these variables are not available: publish the endpoint behind a trusted HTTPS reverse proxy or tunnel instead, keeping the `Authorization: Bearer <token>` requirement.

## Security

Anyone with the MCP access token can read, change and delete everything the configured \*arr API keys can — including adding series/movies and triggering downloads. Keep port 8768 inside your local network; do not forward it to the internet. Use **read-only mode** if you only want the assistant to browse your library. The proxy also answers `GET /healthz` without a token.

## Disclaimer

The MCP server ([`aplaceforallmystuff/mcp-arr`](https://github.com/aplaceforallmystuff/mcp-arr)) is licensed **MIT**. The add-on adds the token check and Home Assistant option handling.
