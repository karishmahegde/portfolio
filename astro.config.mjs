// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // The live address; link previews and the canonical link need it.
  site: 'https://karishmahegde.netlify.app',
  integrations: [react(), mdx()],
  vite: {
    plugins: [tailwindcss()]
  }
});
