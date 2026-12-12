// @ts-check
import { defineConfig } from 'astro/config';

// The site is served at https://www.cognome.com/ai-escape-tracker/.
// Static output only. Do not add an adapter or client-side JavaScript.
// The build writes to dist/ai-escape-tracker/ so the deployed files sit under
// the same path as on www.cognome.com. A proxy can pass the path through unchanged.
export default defineConfig({
  outDir: './dist/ai-escape-tracker',
  site: 'https://www.cognome.com',
  base: '/ai-escape-tracker',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // Never inline scripts or assets: the security policy blocks inline scripts
  // (script-src 'self') and data: images (img-src 'self').
  vite: { build: { assetsInlineLimit: 0 } },
});
