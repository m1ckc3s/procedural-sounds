import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// The one alias, matching tsconfig's. Rendering uses a native binding, so tests run in forked
// processes rather than worker threads.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL(".", import.meta.url)) } },
  test: { include: ["cli/test/**/*.test.ts"], pool: "forks" },
});
