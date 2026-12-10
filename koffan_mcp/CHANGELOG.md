## 1.0.0

- Initial release: builds koffan-mcp at commit `f80d185` from source (upstream's own image is amd64-only) and serves its native stateless Streamable HTTP transport on port 8767 at `/mcp/<Koffan API token>`.
- Tools: `get_lists`, `get_list`, `add_items`, `check_items`, `update_item`, `remove_items`, `clear_checked`.
- Requires Koffan's API token (`api_token` in the Koffan add-on options); the token in the URL path is the credential, validated against Koffan per request.
