import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import topicSections, { displayMaths } from './src/markdown/topic-sections.mjs';

// Set SITE to your address, and BASE if the site lives in a folder, as on GitHub Pages.
export default defineConfig({
  site: process.env.SITE,
  base: process.env.BASE || '/',
  trailingSlash: 'always',
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath, displayMaths],
      rehypePlugins: [rehypeKatex, topicSections],
    }),
  },
  vite: { build: { target: 'es2022', chunkSizeWarningLimit: 900 } },
});
