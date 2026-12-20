import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/** Paylaşım görseli tam adres ister; Vercel ve Netlify bunu derlemede kendisi verir, GitHub Pages iş akışı VITE_SITE_URL ile. */
const { VITE_SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, NETLIFY, URL: NETLIFY_URL } = process.env;
const siteUrl =
  VITE_SITE_URL ??
  (VERCEL_PROJECT_PRODUCTION_URL && `https://${VERCEL_PROJECT_PRODUCTION_URL}`) ??
  (NETLIFY && NETLIFY_URL) ??
  '';

export default defineConfig({
  // GitHub Pages siteyi depo adının altında yayınlar; derlemede BASE_PATH ile verilir.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    {
      name: 'site-url',
      transformIndexHtml: (html) => html.replaceAll('__SITE_URL__', siteUrl.replace(/\/$/, '')),
    },
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    // e2e klasörü Playwright'ındır.
    include: ['src/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // Testlerde sınıf adları okunabilir kalsın.
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
