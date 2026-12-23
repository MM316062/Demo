import { defineConfig } from 'vite';

export default defineConfig({
  // W trakcie programowania zapytania /api trafiają z Vite do serwera na porcie 3000.
  server: { proxy: { '/api': 'http://127.0.0.1:3000' } },
});
