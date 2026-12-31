/// <reference types="vitest/config" />
import lumiose from "@lumiose/vite";
import { defineConfig } from "vite";

export default defineConfig({
  // WebKit reports an error for each speculative prefetch over the fixture's HTTP server.
  // The travel journal tests prefetching. Keep console errors actionable in the UI tests.
  plugins: [lumiose({ mode: "server", prefetch: "none" })],
  // The browser tests run with Playwright (`pnpm test:e2e`), not Vitest.
  test: { include: [], passWithNoTests: true },
});
