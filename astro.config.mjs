import { defineConfig } from 'astro/config';

// BASE_PATH lets the same build serve from GitHub Pages (/portfolio_site) or a root domain (Vercel).
const base = process.env.BASE_PATH ?? '/';
const site = process.env.SITE_URL ?? 'https://eigengrau-esque.github.io';

export default defineConfig({
  site,
  build: { inlineStylesheets: 'always' },
  base,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
});
