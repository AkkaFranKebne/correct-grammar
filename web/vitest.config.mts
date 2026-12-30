import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/*
  Unit tests for plain functions (web/src/lib). Pages and Server Components
  are tested with Playwright (e2e/), which runs the real app.
*/
export default defineConfig({
  resolve: {
    alias: {
      // The same @/ paths as tsconfig.json.
      "@": fileURLToPath(new URL("./src", import.meta.url)),
      // "server-only" throws when imported outside Next.js's server build.
      // In tests we are the server, so it becomes an empty module. The check it
      // does (no server code in a client file) stays with next build.
      "server-only": fileURLToPath(new URL("./test/server-only.ts", import.meta.url)),
    },
  },
  test: {
    include: ["src/**/*.test.ts"], // not e2e/*.spec.ts: those are Playwright's
    environment: "node",
  },
});
