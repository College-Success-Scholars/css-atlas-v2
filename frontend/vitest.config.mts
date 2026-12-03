import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

process.env.TZ = "America/New_York";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    // Node 25+ defines its own global localStorage, which hides jsdom's in
    // `@vitest-environment jsdom` tests. Turn it off so jsdom's storage is used.
    execArgv: ["--no-experimental-webstorage"],
    globals: true,
    include: ["{app,components,lib,hooks}/**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./"),
    },
  },
});