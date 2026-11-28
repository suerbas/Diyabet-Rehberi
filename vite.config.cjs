import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    base: './',
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    build: {
      rollupOptions: {
        output: {
          // React and the router in a long-lived file (cached across site updates), icons in one
          // file instead of a dozen tiny ones; the chart library stays with the lazily loaded chart
          manualChunks(id) {
            if (/node_modules[\/](react|react-dom|scheduler|react-router|react-router-dom|cookie|set-cookie-parser)[\/]/.test(id)) return 'vendor';
            if (id.includes('lucide-react')) return 'icons';
            return undefined;
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
});
