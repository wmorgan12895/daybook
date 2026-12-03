import tailwindcss from "@tailwindcss/vite";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react(), tailwindcss(), vanillaExtractPlugin()],
  server: {
    proxy: { "/api": "http://127.0.0.1:8080" },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
    setupFiles: ["src/test-setup.ts"],
    coverage: {
      provider: "v8",
      include: [
        "src/domain/**",
        "src/data/**/*.ts",
        "src/routing/params.ts",
        "src/features/entry/debounce.ts",
        "src/features/settings/theme.ts",
      ],
      exclude: ["src/data/api-types.ts"],
      thresholds: { lines: 75, branches: 75, functions: 75, statements: 75 },
    },
  },
});
