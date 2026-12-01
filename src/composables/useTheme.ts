import { computed, ref, watchEffect } from 'vue'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'theme'
const media = window.matchMedia('(prefers-color-scheme: dark)')

const readStored = (): Theme | null => {
	try {
		const value = localStorage.getItem(STORAGE_KEY)
		return value === 'light' || value === 'dark' ? value : null
	} catch {
		return null
	}
}

/** Explicit choice of the visitor; null means "follow the system" */
const stored = ref<Theme | null>(readStored())
const system = ref<Theme>(media.matches ? 'dark' : 'light')
media.addEventListener('change', (e) => (system.value = e.matches ? 'dark' : 'light'))

/** The theme in effect */
export const theme = computed<Theme>(() => stored.value ?? system.value)

watchEffect(() => {
	const root = document.documentElement
	root.dataset.theme = theme.value
	// Keep the browser chrome (mobile address bar) the colour of the paper
	const paper = getComputedStyle(root).getPropertyValue('--paper').trim()
	document.querySelector('meta[name="theme-color"]')?.setAttribute('content', paper)
})

export function toggleTheme() {
	stored.value = theme.value === 'dark' ? 'light' : 'dark'
	try {
		localStorage.setItem(STORAGE_KEY, stored.value)
	} catch {
		/* storage unavailable */
	}
}
