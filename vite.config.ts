import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import katex from 'katex'
import { fileURLToPath, URL } from 'node:url'
import { FORMULAS } from './src/content/formulas.ts'

/**
 * Renders every formula of src/content/formulas.ts to HTML + MathML at build time and exposes
 * them as `virtual:formulas` (inline and display variants). The site ships KaTeX's stylesheet and fonts, but none of its JS.
 * Editing formulas.ts needs a dev-server restart (the config imports it once).
 */
function prerenderFormulas(): Plugin {
	const publicId = 'virtual:formulas'
	const resolvedId = '\0' + publicId
	return {
		name: 'prerender-formulas',
		resolveId(id) {
			if (id === publicId) return resolvedId
		},
		load(id) {
			if (id !== resolvedId) return
			const render = (displayMode: boolean) =>
				Object.fromEntries(
					Object.entries(FORMULAS).map(([key, tex]) => [
						key,
						katex.renderToString(tex, { displayMode, throwOnError: true, strict: 'error' }),
					]),
				)
			return `export const inline = ${JSON.stringify(render(false))}
export const display = ${JSON.stringify(render(true))}`
		},
	}
}

export default defineConfig({
	plugins: [vue(), tailwindcss(), prerenderFormulas()],
	// Compile-time flags: drop the Options API, the legacy vue-i18n API and devtools hooks
	define: {
		__VUE_OPTIONS_API__: false,
		__VUE_PROD_DEVTOOLS__: false,
		__VUE_PROD_HYDRATION_MISMATCH_DETAILS__: false,
		__VUE_I18N_FULL_INSTALL__: false,
		__VUE_I18N_LEGACY_API__: false,
		__INTLIFY_PROD_DEVTOOLS__: false,
	},
	resolve: {
		alias: {
			'@': fileURLToPath(new URL('./src', import.meta.url)),
		},
	},
	build: {
		target: 'baseline-widely-available',
		sourcemap: false,
	},
	server: {
		port: 5173,
		host: 'localhost',
	},
	preview: {
		port: 4173,
		host: 'localhost',
	},
})
