// @ts-check
import { defineConfig } from 'astro/config';

// The site is served at https://www.cognome.com/ai-escape-tracker/.
// Static output only. Do not add an adapter or client-side JavaScript.
export default defineConfig({
  site: 'https://www.cognome.com',
  base: '/ai-escape-tracker',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
