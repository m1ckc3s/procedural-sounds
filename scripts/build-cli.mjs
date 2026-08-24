import { build } from "esbuild";

// The terminal surface bundled for Node. The curation snapshot lib/curation.ts imports is
// inlined here exactly as next build inlines it for the product, so the CLI ships the same
// library the page draws from and reads no files at runtime.
await build({
  entryPoints: ["cli/cli.ts"],
  outdir: "dist",
  outExtension: { ".js": ".mjs" },
  bundle: true,
  platform: "node",
  format: "esm",
  // Keeps the tui's dynamic import dynamic, so notify never loads @opentui/core.
  splitting: true,
  target: "node20",
  // Native bindings stay external: they are optional dependencies, resolved at run time.
  external: ["@opentui/core", "node-web-audio-api"],
  logLevel: "info",
});
