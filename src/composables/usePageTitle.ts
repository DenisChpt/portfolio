import { watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'

/** Sets the document title; pass nothing on the home page to use the site title alone */
export function usePageTitle(page?: () => string | undefined) {
	const { t } = useI18n()
	watchEffect(() => {
		const name = page?.()
		document.title = name ? t('meta.pageTitle', { page: name }) : t('meta.title')
	})
}
