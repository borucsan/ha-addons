# mcp-arr-server serves MCP over Streamable HTTP natively (MCP_TRANSPORT=http),
# so no stdio bridge is needed. The package is pinned and installed at build
# time (Node 24); no download happens at startup.
FROM node:24-slim

ARG MCP_ARR_VERSION=1.9.0

RUN npm install -g "mcp-arr-server@${MCP_ARR_VERSION}" \
    && npm cache clean --force

ARG BUILD_VERSION
LABEL maintainer="Dawid Karwot <contact@dkarwot.me>"
LABEL io.hass.version=${BUILD_VERSION}
LABEL io.hass.type="addon"
LABEL io.hass.arch="aarch64|amd64"

COPY rootfs /

EXPOSE 8768

CMD ["node", "/run.js"]
