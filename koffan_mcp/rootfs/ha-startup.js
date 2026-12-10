#!/usr/bin/env bun
/** Start koffan-mcp with Home Assistant add-on options.
 *
 * Reads /data/options.json for the Koffan address, then runs the upstream
 * server (stateless Streamable HTTP on :8767/mcp/<Koffan API token>).
 * The token itself is part of the request path and is validated by upstream
 * against Koffan on every request, so no wrapper auth is needed here.
 */
"use strict";

const { spawn } = require("node:child_process");
const fs = require("node:fs");

const OPTIONS_PATH = "/data/options.json";
const DEFAULT_KOFFAN_URL = "http://koffan:8080";
const PORT = "8767";

function fail(message) {
  console.error(`[koffan-mcp] ERROR: ${message}`);
  process.exit(1);
}

function loadKoffanUrl() {
  let options = {};
  try {
    options = JSON.parse(fs.readFileSync(OPTIONS_PATH, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") {
      fail(`cannot read ${OPTIONS_PATH}: ${error.message}`);
    }
  }

  const raw =
    (options.koffan_url == null ? "" : String(options.koffan_url).trim()) ||
    process.env.KOFFAN_URL ||
    DEFAULT_KOFFAN_URL;
  const url = raw.replace(/\/+$/, "");

  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    fail(`koffan_url is not a valid URL: ${url}`);
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    fail(`koffan_url must start with http:// or https://: ${url}`);
  }
  return url;
}

function main() {
  const koffanUrl = loadKoffanUrl();
  const env = { ...process.env, KOFFAN_URL: koffanUrl, PORT };

  console.log(`[koffan-mcp] Serving Streamable HTTP on http://0.0.0.0:${PORT}/mcp/<token>, Koffan at ${koffanUrl}`);
  const child = spawn("bun", ["src/index.ts"], {
    cwd: "/app",
    env,
    stdio: "inherit",
  });

  for (const signal of ["SIGTERM", "SIGINT"]) {
    process.on(signal, () => child.kill(signal));
  }
  child.on("error", (error) => fail(`cannot start koffan-mcp: ${error.message}`));
  child.on("exit", (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
}

main();
