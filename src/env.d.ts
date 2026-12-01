/// <reference types="vite/client" />

declare module 'virtual:formulas' {
	import type { FormulaKey } from '@/content/formulas'
	export const inline: Record<FormulaKey, string>
	export const display: Record<FormulaKey, string>
}

interface ImportMetaEnv {
	readonly VITE_API_URL?: string
	readonly VITE_EMAIL?: string
	readonly VITE_GITHUB_USERNAME?: string
	readonly VITE_LINKEDIN_USERNAME?: string
}
