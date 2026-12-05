import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), '');
// Cloudflare Pages 的非 main 分支视为预览：不使用正式域名，全站 noindex
const isPreview = Boolean(process.env.CF_PAGES_BRANCH) && process.env.CF_PAGES_BRANCH !== 'main';
const siteUrl = isPreview ? '' : (env.SITE_URL || '').trim().replace(/\/+$/, '');

export default defineConfig({
  site: siteUrl || 'http://localhost:4321',
  trailingSlash: 'always',
  output: 'static',
  build: { inlineStylesheets: 'always' },
  integrations: [react(), mdx()],
  vite: {
    plugins: [tailwindcss()],
    define: {
      'import.meta.env.PUBLIC_HAS_SITE_URL': JSON.stringify(Boolean(siteUrl)),
      'import.meta.env.PUBLIC_GOOGLE_VERIFY': JSON.stringify(env.GOOGLE_SITE_VERIFICATION || ''),
      'import.meta.env.PUBLIC_BING_VERIFY': JSON.stringify(env.BING_SITE_VERIFICATION || ''),
      'import.meta.env.PUBLIC_CONTACT_EMAIL': JSON.stringify(env.CONTACT_EMAIL || ''),
    },
  },
});
