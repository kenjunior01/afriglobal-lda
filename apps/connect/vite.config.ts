import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import path from 'path';

export default defineConfig(({ mode }) => ({
  server: {
    host: '::',
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  plugins: [
    react(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@afriglobal/ui': path.resolve(__dirname, '../../packages/ui/src'),
      '@afriglobal/auth': path.resolve(__dirname, '../../packages/auth/src'),
      '@afriglobal/chat': path.resolve(__dirname, '../../packages/chat/src'),
      '@afriglobal/notifications': path.resolve(__dirname, '../../packages/notifications/src'),
      '@afriglobal/pdf': path.resolve(__dirname, '../../packages/pdf/src'),
      '@afriglobal/marketplace-core': path.resolve(__dirname, '../../packages/marketplace-core/src'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: mode === 'development',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          supabase: ['@supabase/supabase-js'],
          query: ['@tanstack/react-query'],
          forms: ['react-hook-form', '@hookform/resolvers', 'zod'],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
}));