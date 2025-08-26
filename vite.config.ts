import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
	plugins: [
		sveltekit(),
		tailwindcss(),
	],
	esbuild: {
		// sourcemap: true,
		// inlineSources ensures original TS text is included in source map
		sourcemap: true, 
		sourcesContent: true,
	},
	build: {
		sourcemap: true, // enable sourcemaps in dev
		minify: false
	},
	server: {
		// hmr: false
	},
});
