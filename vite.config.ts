import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Expose ALLOWED_EMAIL_DOMAINS directly from .env without requiring a VITE_ prefix
  envPrefix: ['VITE_', 'ALLOWED_EMAIL_DOMAINS'],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
});
