#!/usr/bin/env node
/** Run mcp-arr-server with Home Assistant add-on options.
 *
 * mcp-arr-server serves MCP over Streamable HTTP natively (MCP_TRANSPORT=http),
 * so there is no stdio bridge. Upstream has no authentication of its own, so a
 * minimal built-in reverse proxy enforces the bearer token (auth_token) in
 * front of the native endpoint.
 *
 * mcp-arr binds 127.0.0.1:8769; the proxy listens on 0.0.0.0:8768 and answers
 * GET /healthz without a token.
 */
"use strict";

const { spawn } = require("node:child_process");
const fs = require("node:fs");
const http = require("node:http");

const OPTIONS_PATH = "/data/options.json";
const MIN_TOKEN_LENGTH = 16;
const LISTEN_HOST = "0.0.0.0";
const LISTEN_PORT = 8768;
const UPSTREAM_HOST = "127.0.0.1";
const UPSTREAM_PORT = 8769;

const SERVICES = [
  { name: "SONARR", label: "Sonarr" },
  { name: "RADARR", label: "Radarr" },
  { name: "LIDARR", label: "Lidarr" },
  { name: "PROWLARR", label: "Prowlarr" },
];

// Hop-by-hop headers are per-connection and must not be forwarded (RFC 7230).
const HOP_BY_HOP = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
]);

function log(level, message, ...args) {
  console.error(`[arr-mcp] ${level}: ${message}`, ...args);
}

function fail(message) {
  log("ERROR", message);
  process.exit(1);
}

function loadOptions() {
  let options;
  try {
    options = JSON.parse(fs.readFileSync(OPTIONS_PATH, "utf8"));
  } catch (error) {
    fail(`cannot read ${OPTIONS_PATH}: ${error.message}`);
  }

  const str = (key) => (options[key] == null ? "" : String(options[key]).trim());

  const token = str("auth_token");
  if (token.length < MIN_TOKEN_LENGTH) {
    fail(
      `auth_token must be at least ${MIN_TOKEN_LENGTH} characters ` +
        "(e.g. generate one with `openssl rand -hex 32`)"
    );
  }

  const env = {
    MCP_TRANSPORT: "http",
    HOST: UPSTREAM_HOST,
    PORT: String(UPSTREAM_PORT),
    MCP_PATH: "/mcp",
  };

  for (const { name, label } of SERVICES) {
    const url = str(`${name.toLowerCase()}_url`).replace(/\/+$/, "");
    const apiKey = str(`${name.toLowerCase()}_api_key`);

    if (url || apiKey) {
      if (!url || !apiKey) {
        fail(`${label}: set both the URL and the API key, or leave both empty`);
      }
      let parsed;
      try {
        parsed = new URL(url);
      } catch {
        fail(`${label} URL is not a valid URL: ${url}`);
      }
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        fail(`${label} URL must start with http:// or https://: ${url}`);
      }
      env[`${name}_URL`] = url;
      env[`${name}_API_KEY`] = apiKey;
    }
  }

  if (options.read_only) {
    env.ARR_READ_ONLY = "true";
  }

  return { env, token };
}

function startProxy(token) {
  const expected = `Bearer ${token}`;

  const server = http.createServer((req, res) => {
    if (req.url === "/healthz") {
      res.writeHead(200, { "content-type": "text/plain" });
      res.end("ok");
      return;
    }

    if (req.headers.authorization !== expected) {
      res.writeHead(401, {
        "content-type": "application/json",
        "www-authenticate": "Bearer",
      });
      res.end('{"error":"unauthorized"}');
      return;
    }

    const headers = {};
    for (const [name, value] of Object.entries(req.headers)) {
      if (value === undefined || HOP_BY_HOP.has(name)) continue;
      if (name === "host") continue; // Node sets it for the upstream request.
      headers[name] = value;
    }

    const upstream = http.request(
      {
        host: UPSTREAM_HOST,
        port: UPSTREAM_PORT,
        method: req.method,
        path: req.url,
        headers,
      },
      (upstreamRes) => {
        const responseHeaders = {};
        for (const [name, value] of Object.entries(upstreamRes.headers)) {
          if (value === undefined || HOP_BY_HOP.has(name)) continue;
          responseHeaders[name] = value;
        }
        res.writeHead(upstreamRes.statusCode, responseHeaders);
        upstreamRes.pipe(res);
      }
    );

    upstream.on("error", (error) => {
      log("WARNING", `upstream unavailable: ${error.message}`);
      res.writeHead(502, { "content-type": "application/json" });
      res.end('{"error":"upstream unavailable"}');
    });

    req.pipe(upstream);
  });

  server.listen(LISTEN_PORT, LISTEN_HOST, () => {
    log("INFO", `Serving Arr MCP (Streamable HTTP) on http://${LISTEN_HOST}:${LISTEN_PORT}/mcp`);
  });

  return server;
}

function main() {
  const options = loadOptions();

  const child = spawn("mcp-arr", [], {
    env: { ...process.env, ...options.env },
    stdio: "inherit",
  });

  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.on(signal, () => child.kill(signal));
  }
  child.on("error", (error) => fail(`cannot start mcp-arr: ${error.message}`));
  child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));

  startProxy(options.token);
}

main();
