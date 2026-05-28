import { defineConfig } from "vitest/config";
import path from "path";

export default defineConfig({
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/__tests__/admin/setup.ts"],
    include: ["src/__tests__/admin/**/*.test.{ts,tsx}"],
    testTimeout: 30000,
    reporters: [
      "default",
      "./vitest-progress-reporter.mjs",
    ],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
