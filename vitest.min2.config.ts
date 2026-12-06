import { defineConfig } from "vitest/config";

export default defineConfig({
  test: { include: ["src/test/example.test.ts"] },
});