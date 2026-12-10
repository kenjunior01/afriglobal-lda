import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";

const repoRoot = __dirname;
const connectRoot = path.resolve(repoRoot, "apps/connect");

export default defineConfig({
  root: connectRoot,
  server: {
    host: "::",
    port: 8080,
    allowedHosts: true,
    hmr: { overlay: false },
  },
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(connectRoot, "src"),
      "@afriglobal/ui": path.resolve(repoRoot, "packages/ui/src"),
      "@afriglobal/auth": path.resolve(repoRoot, "packages/auth/src"),
      "@afriglobal/chat": path.resolve(repoRoot, "packages/chat/src"),
      "@afriglobal/notifications": path.resolve(repoRoot, "packages/notifications/src"),
      "@afriglobal/pdf": path.resolve(repoRoot, "packages/pdf/src"),
      "@afriglobal/marketplace-core": path.resolve(repoRoot, "packages/marketplace-core/src"),
    },
  },
  build: {
    outDir: path.resolve(repoRoot, "dist"),
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          supabase: ["@supabase/supabase-js"],
          query: ["@tanstack/react-query"],
          forms: ["react-hook-form", "@hookform/resolvers", "zod"],
        },
      },
    },
  },
});
