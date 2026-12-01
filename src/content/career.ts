import { PROJECTS } from './projects'

/**
 * Dates are ISO (YYYY or YYYY-MM) and formatted in the visitor's language.
 * Roles and descriptions live in the locale files under `about.experience.<id>` / `about.education.<id>`.
 */
export interface Period {
	start: string
	end?: string
}

export interface ExperienceEntry extends Period {
	id: 'thalesLas' | 'thalesRomania'
	company: string
}

export interface EducationEntry extends Period {
	id: 'polytech' | 'selfStudy'
	/** Fixed name; when absent, `about.education.<id>.institution` is used */
	institution?: string
}

export const EXPERIENCE: ExperienceEntry[] = [
	{ id: 'thalesLas', company: 'Thales Land & Air Systems', start: '2023-09', end: '2025-08' },
	{ id: 'thalesRomania', company: 'Thales Romania', start: '2025-06', end: '2025-08' },
]

export const EDUCATION: EducationEntry[] = [
	{ id: 'polytech', institution: 'Polytech Paris-Saclay', start: '2022', end: '2025' },
	{ id: 'selfStudy', start: '2023', end: '2025' },
]

export type SkillLevel = 'expert' | 'advanced' | 'intermediate' | 'beginner'

export interface Language {
	name: string
	level: SkillLevel
}

/** Self-assessed, most practised first */
export const LANGUAGES: Language[] = [
	{ name: 'Python', level: 'expert' },
	{ name: 'Rust', level: 'expert' },
	{ name: 'C++', level: 'advanced' },
	{ name: 'Vue.js', level: 'intermediate' },
	{ name: 'TypeScript', level: 'beginner' },
]

/** Slugs of the projects that use a given language */
export const projectsUsing = (name: string) =>
	PROJECTS.filter((p) => p.tech.includes(name)).map((p) => p.slug)
