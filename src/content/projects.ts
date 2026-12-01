import type { FormulaKey } from './formulas'

export type ProjectStatus = 'in-progress' | 'active' | 'completed' | 'archived'
export type ProjectContext = 'personal' | 'thales'
/** Figures drawn on project pages, see components/figures/ProjectFigure.vue */
export type FigureKey = 'heat' | 'persistence' | 'sphere' | 'architecture'

/**
 * Structural data of a project. Its text (title, summary, description, figure caption)
 * lives in the locale files under `projects.items.<slug>`.
 */
export interface ProjectMeta {
	/** Legacy numeric id, still accepted in old `/projects?project=<id>` links */
	id: number
	slug: string
	context: ProjectContext
	status: ProjectStatus
	tech: string[]
	/**
	 * Key of the project's defining equation, see formulas.ts. Only for projects that are
	 * mathematical at heart: the others are shown through their figure alone.
	 */
	formula?: FormulaKey
	/**
	 * Figure shown on the project page, only when it explains something the text cannot; its
	 * caption is `projects.items.<slug>.figure`. Figures never appear in the project lists.
	 */
	figure?: FigureKey
	/** Position in the selected work of the home page, from 1 */
	featured?: number
	sourceUrl?: string
	/** Optional demo video served from /public */
	video?: string
	/** Project logo in /public/images, not displayed by the current design */
	logo?: string
}

/** Technologies that stay listed on projects but are not offered as filters */
export const HIDDEN_FILTER_TECHS = ['OpenGL']

export const PROJECTS: ProjectMeta[] = [
	{
		id: 8,
		slug: 'fluxion',
		context: 'personal',
		status: 'in-progress',
		tech: ['Rust', 'C++', 'Maths'],
		formula: 'fluxion',
		figure: 'heat',
		sourceUrl: 'https://github.com/DenisChpt/fluxion',
		logo: '/images/Fluxion_logo.webp',
	},
	{
		id: 5,
		slug: 'synaplex',
		context: 'personal',
		status: 'active',
		tech: ['Rust', 'Python', 'Maths'],
		formula: 'synaplex',
		figure: 'persistence',
		featured: 2,
		sourceUrl: 'https://github.com/DenisChpt/synaplex',
		logo: '/images/Synaplex_logo.webp',
	},
	{
		id: 2,
		slug: 'riemannopt',
		context: 'personal',
		status: 'active',
		tech: ['Rust', 'Python', 'Maths'],
		formula: 'riemannopt',
		figure: 'sphere',
		featured: 3,
		sourceUrl: 'https://github.com/DenisChpt/RiemannOpt',
		logo: '/images/RiemannOpt_logo.webp',
	},
	{
		id: 4,
		slug: 'wazuh-ai-assistant',
		context: 'thales',
		status: 'completed',
		tech: ['Python', 'Docker', 'GitLab CI'],
		figure: 'architecture',
		logo: '/images/Thales_logo.webp',
	},
	{
		id: 1,
		slug: 'ci-cd-chain',
		context: 'thales',
		status: 'completed',
		tech: ['Python', 'Jenkins', 'GitLab CI'],
		featured: 1,
		logo: '/images/Thales_logo.webp',
	},
	{
		id: 3,
		slug: 'minepp',
		context: 'personal',
		status: 'archived',
		tech: ['C++', 'OpenGL'],
		sourceUrl: 'https://github.com/DenisChpt/MinePP',
		logo: '/images/MinePP_logo.webp',
	},
	{
		id: 6,
		slug: 'portfolio',
		context: 'personal',
		status: 'active',
		tech: ['Vue.js', 'TypeScript'],
		sourceUrl: 'https://github.com/DenisChpt/portfolio',
		// /videos/portfolio.mp4 still exists, but it shows the previous design of the site
		logo: '/images/Portfolio_logo.webp',
	},
]

/** Every technology offered as a filter, sorted */
export const FILTER_TECHS = [...new Set(PROJECTS.flatMap((p) => p.tech))]
	.filter((tech) => !HIDDEN_FILTER_TECHS.includes(tech))
	.sort((a, b) => a.localeCompare(b))
