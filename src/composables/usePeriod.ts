import { useI18n } from 'vue-i18n'
import type { Period } from '@/content/career'

const toDate = (iso: string) => {
	const [year, month = '1'] = iso.split('-')
	return new Date(Number(year), Number(month) - 1, 1)
}

/** Formats an ISO period ("2023-09" → "2025-08") in the current language, e.g. "Sep 2023 – Aug 2025" */
export function usePeriod() {
	const { locale, t } = useI18n()

	return (period: Period) => {
		const withMonth = period.start.length > 4
		const format = new Intl.DateTimeFormat(locale.value, {
			year: 'numeric',
			...(withMonth ? { month: 'short' } : {}),
		})
		const start = toDate(period.start)
		if (!period.end) return `${format.format(start)} – ${t('about.present')}`
		return format.formatRange(start, toDate(period.end))
	}
}
