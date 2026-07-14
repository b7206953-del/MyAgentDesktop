#!/usr/bin/env node
// Bundles electron/main.ts and electron/preload.ts into self-contained files
// in dist/ so the packaged app doesn't need node_modules/tsx at runtime.
import { build } from "esbuild";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdirSync } from "node:fs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "..");
const distDir = resolve(root, "dist");
mkdirSync(distDir, { recursive: true });

const mainEntry = resolve(root, "electron/main.ts");
const mainOut = resolve(distDir, "electron-main.mjs");
const preloadEntry = resolve(root, "electron/preload.ts");
const preloadOut = resolve(distDir, "electron-preload.js");

const external = ["electron"];
const isDev = process.argv.includes("--dev");

await build({
  entryPoints: [mainEntry],
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node20",
  outfile: mainOut,
  external,
  banner: {
    js: "import { createRequire } from 'module'; const require = createRequire(import.meta.url);",
  },
  logLevel: "info",
});
console.log(`bundled ${mainOut}${isDev ? " (dev)" : ""}`);

await build({
  entryPoints: [preloadEntry],
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node20",
  outfile: preloadOut,
  external,
  logLevel: "info",
});
console.log(`bundled ${preloadOut}${isDev ? " (dev)" : ""}`);
