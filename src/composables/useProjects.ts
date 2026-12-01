import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { PROJECTS, type ProjectMeta } from '@/content/projects'

export interface Project extends ProjectMeta {
	title: string
	kind: string
	summary: string
	description: string
	/** Caption of the figure, for projects that have one */
	caption?: string
}

/** Projects with their text in the current language */
export function useProjects() {
	const { t } = useI18n()

	const projects = computed<Project[]>(() =>
		PROJECTS.map((meta) => {
			const key = `projects.items.${meta.slug}`
			return {
				...meta,
				title: t(`${key}.title`),
				kind: t(`${key}.kind`),
				summary: t(`${key}.summary`),
				description: t(`${key}.description`),
				caption: meta.figure ? t(`${key}.figure`) : undefined,
			}
		}),
	)

	const bySlug = (slug: string) => projects.value.find((p) => p.slug === slug)

	return { projects, bySlug }
}
