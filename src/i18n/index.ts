/**
 * Six languages. English ships in the main bundle, the others are loaded on demand.
 * The first visit follows the browser's languages; an explicit choice is remembered.
 * Arabic switches the document to right-to-left.
 */
import { createI18n } from 'vue-i18n'
import en from './locales/en.json'

type Messages = typeof en

export const LOCALES = [
	{ code: 'en', name: 'English' },
	{ code: 'fr', name: 'Français' },
	{ code: 'de', name: 'Deutsch' },
	{ code: 'es', name: 'Español' },
	{ code: 'pt', name: 'Português' },
	{ code: 'ar', name: 'العربية' },
] as const

export type LocaleCode = (typeof LOCALES)[number]['code']

const RTL_LOCALES: LocaleCode[] = ['ar']
const STORAGE_KEY = 'locale'

const loaders: Record<Exclude<LocaleCode, 'en'>, () => Promise<{ default: Messages }>> = {
	fr: () => import('./locales/fr.json'),
	de: () => import('./locales/de.json'),
	es: () => import('./locales/es.json'),
	pt: () => import('./locales/pt.json'),
	ar: () => import('./locales/ar.json'),
}

const i18n = createI18n({
	legacy: false,
	locale: 'en',
	fallbackLocale: 'en',
	messages: { en } as Record<string, Messages>,
})

const isLocale = (code: unknown): code is LocaleCode => LOCALES.some((l) => l.code === code)

function detectLocale(): LocaleCode {
	try {
		const saved = localStorage.getItem(STORAGE_KEY)
		if (isLocale(saved)) return saved
	} catch {
		/* storage unavailable */
	}
	for (const tag of navigator.languages ?? [navigator.language]) {
		const base = tag.toLowerCase().split('-')[0]
		if (isLocale(base)) return base
	}
	return 'en'
}

export const isRtl = (code: string) => RTL_LOCALES.includes(code as LocaleCode)

export async function setLocale(code: LocaleCode, remember = true) {
	const { global } = i18n
	if (!global.availableLocales.includes(code) && code !== 'en') {
		global.setLocaleMessage(code, (await loaders[code]()).default)
	}
	global.locale.value = code
	document.documentElement.lang = code
	document.documentElement.dir = isRtl(code) ? 'rtl' : 'ltr'
	if (remember) {
		try {
			localStorage.setItem(STORAGE_KEY, code)
		} catch {
			/* storage unavailable */
		}
	}
}

/** Loads the visitor's language before the first render, so nobody sees a flash of English */
export async function initLocale() {
	try {
		await setLocale(detectLocale(), false)
	} catch {
		await setLocale('en', false)
	}
}

export default i18n
