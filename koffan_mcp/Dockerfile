# Base image and upstream commit live here: Supervisor 2026.04+ no longer
# takes them from build.yaml. Upstream publishes an amd64-only image, so the
# add-on builds the server from source (multi-arch, like mealie_mcp).
# Upstream is natively Streamable HTTP (stateless, JSON responses); the
# Koffan API token travels in the URL path (/mcp/<token>), so there is no
# extra token check to enforce here.
FROM oven/bun:1-alpine

ARG KOFFAN_MCP_REF=f80d185dedbfe7a10b5f6ce36977fcfb82a3c2c5
ADD https://github.com/dfalling/koffan-mcp/archive/${KOFFAN_MCP_REF}.tar.gz /tmp/src.tar.gz
RUN mkdir /app && tar -xzf /tmp/src.tar.gz -C /app --strip-components=1

WORKDIR /app
RUN bun install --frozen-lockfile --production

ARG BUILD_VERSION
LABEL maintainer="Dawid Karwot <contact@dkarwot.me>"
LABEL io.hass.version=${BUILD_VERSION}
LABEL io.hass.type="addon"
LABEL io.hass.arch="aarch64|amd64"

ENV NODE_ENV=production

COPY rootfs /

# Runs as root so /data/options.json (0600, owned by root) stays readable.
EXPOSE 8767

CMD ["bun", "/ha-startup.js"]
