## 1.0.0

- Initial release: `mcp-arr-server` 1.9.0 served over its native Streamable HTTP transport on port 8768 (`/mcp`); no stdio bridge needed.
- Tools for Sonarr, Radarr, Lidarr and Prowlarr, plus TRaSH Guides and generic `search`/`fetch`; only the services you configure are exposed.
- Requires a bearer token (`auth_token`) for every request, enforced by a thin built-in reverse proxy (upstream has no authentication).
- Optional read-only mode (`read_only`) hides all state-changing tools.
