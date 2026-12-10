## 2.20.0-1

- Updated Koffan to version 2.20.0 (2.18.0: new items at top/bottom of a section, configurable `SESSION_DURATION`; 2.19.0: Markdown import; 2.20.0: Markdown export, larger import files accepted).
- No database migration in 2.18.0–2.20.0.

## 2.17.0-1

- Updated Koffan to version 2.17.0 (move products between lists, offline store lock fix).
- Fixed 404 when opening or creating a list under Home Assistant ingress. Koffan navigates with `location.href = '/lists/ID'` and reads the list ID from `location.pathname`; nginx now points those at an ingress-aware shim in `ha-ingress-patch.js`, the patch also covers `history.pushState`/`replaceState`, and `HX-Redirect` headers get the ingress prefix.
- **Back up the add-on before upgrading:** Koffan 2.16.0 migrates the database on first start and the migration cannot be undone. Restore the backup to downgrade.
- Optional multi-user accounts (`MULTI_USER`) from 2.16.0 stay off, because the add-on runs with `DISABLE_AUTH=true` behind Home Assistant ingress.

## 2.14.1-1

- Updated Koffan to version 2.14.1 (offline shopping, UI scale, webhooks, HTTP 431 fix).
- Disabled the Koffan service worker under Home Assistant ingress so PWA/offline caching does not intercept requests on the HA origin.
- Increased nginx header/proxy buffers to match Koffan's 16 KiB request header limit behind ingress.

## 2.11.0-5

- Replaced fragile nginx text-replacement of JavaScript patterns with a proper JS monkey-patch (`ha-ingress-patch.js`) injected at the start of every page. Patches `window.fetch`, `XMLHttpRequest.open` (htmx), and `WebSocket` (including absolute same-origin URLs like `wss://host/ws`) so all API calls go through the ingress path regardless of how the URL was constructed.

## 2.11.0-4

- Fixed POST/PUT/DELETE requests: Koffan uses JavaScript `fetch()` calls (via Alpine.js) instead of htmx attributes — added sub_filter patterns for single-quoted, double-quoted and backtick template literal variants.

## 2.11.0-3

- Fixed base path issue with HA ingress: added nginx reverse proxy that rewrites absolute paths (`/static/`, htmx attributes, WebSocket) to include the ingress base path so all assets and requests resolve correctly inside the ingress iframe.
- Added `ingress_stream: true` for proper WebSocket support through ingress.

## 2.11.0-2

- Disabled Koffan's built-in authentication — Home Assistant ingress already requires HA login.
- Removed `app_password` and `disable_auth` configuration options (no longer needed).

## 2.11.0-1

- Initial release - added Koffan: Free self-hosted groceries list for families and shared households, version 2.11.0.
