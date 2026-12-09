// @ts-check
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// SITE_URL and BASE_PATH come from the GitHub Pages workflow (actions/configure-pages), so the
// same build works at lorhanmelo.github.io/<repo>/ today and at a custom domain once one is set.
export default defineConfig({
  site: process.env.SITE_URL || 'http://localhost:4321',
  base: process.env.BASE_PATH || '/',

  // Content-Security-Policy as a <meta> tag: Astro hashes every script and style it emits, so
  // nothing else can run. GitHub Pages can't send headers, so frame-ancestors (header-only) is absent.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
    },
  },

  // English is the default and has no prefix (/); Portuguese lives under /pt-br/.
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'pt-br'],
    routing: { prefixDefaultLocale: false },
  },

  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', 'pt-br': 'pt-BR' } },
    }),
  ],
});
