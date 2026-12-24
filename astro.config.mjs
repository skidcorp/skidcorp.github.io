// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
	// `base` isn't needed: a <name>.github.io repo is served from the domain root.
	site: 'https://bullshittery.github.io',
	vite: { plugins: [tailwindcss()] },
});
