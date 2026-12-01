<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useProjects } from '@/composables/useProjects'
import { usePageTitle } from '@/composables/usePageTitle'
import { FILTER_TECHS, type ProjectContext } from '@/content/projects'
import ProjectList from '@/components/ProjectList.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const { projects } = useProjects()
usePageTitle(() => t('nav.projects'))

/* Filters live in the URL (?q=…&tech=Rust,Python): shareable, and the back button restores them */
const readTechs = () =>
	String(route.query.tech ?? '')
		.split(',')
		.filter((tech) => FILTER_TECHS.includes(tech))
const query = ref(String(route.query.q ?? ''))
const techs = ref<string[]>(readTechs())

let urlTimer: ReturnType<typeof setTimeout> | undefined
watch([query, techs], () => {
	clearTimeout(urlTimer)
	urlTimer = setTimeout(() => {
		router.replace({
			query: {
				...(query.value.trim() ? { q: query.value.trim() } : {}),
				...(techs.value.length ? { tech: techs.value.join(',') } : {}),
			},
		})
	}, 250)
})

const toggle = (tech: string) => {
	techs.value = techs.value.includes(tech) ? techs.value.filter((x) => x !== tech) : [...techs.value, tech]
}
const clear = () => {
	query.value = ''
	techs.value = []
}

const normalize = (s: string) =>
	s
		.toLocaleLowerCase()
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')

const filtered = computed(() => {
	const q = normalize(query.value.trim())
	return projects.value.filter((p) => {
		if (techs.value.length && !techs.value.some((tech) => p.tech.includes(tech))) return false
		if (!q) return true
		return [p.title, p.kind, p.summary, ...p.tech].some((field) => normalize(field).includes(q))
	})
})

const groups = computed(() => {
	const order: ProjectContext[] = ['personal', 'thales']
	let start = 0
	return order
		.map((context) => {
			const items = filtered.value.filter((p) => p.context === context)
			const group = { context, items, start }
			start += items.length
			return group
		})
		.filter((g) => g.items.length)
})

const hasFilters = computed(() => !!query.value.trim() || techs.value.length > 0)
</script>

<template>
	<div class="frame pt-14 sm:pt-20">
		<header class="max-w-[44rem]">
			<h1 class="text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] tracking-[-0.03em]">{{ t('projects.title') }}</h1>
			<p class="mt-6 text-[1.375rem] leading-[1.45] text-soft">{{ t('projects.lede') }}</p>
		</header>

		<!-- Filters -->
		<div role="search" class="mt-14 grid gap-6 border-t border-ink pt-6 lg:grid-cols-[20rem_minmax(0,1fr)] lg:gap-12">
			<div>
				<label for="project-search" class="meta block">{{ t('projects.searchLabel') }}</label>
				<input
					id="project-search"
					v-model="query"
					type="search"
					class="field mt-2"
					:placeholder="t('projects.searchPlaceholder')"
					autocomplete="off"
					spellcheck="false"
				/>
			</div>
			<fieldset>
				<legend class="meta">{{ t('projects.filterLabel') }}</legend>
				<div class="mt-2 flex flex-wrap gap-2">
					<button
						v-for="tech in FILTER_TECHS"
						:key="tech"
						type="button"
						:aria-pressed="techs.includes(tech)"
						class="h-11 rounded-[2px] border px-3 font-mono text-[0.8125rem] transition-colors"
						:class="techs.includes(tech) ? 'border-ink bg-ink text-paper' : 'border-mute text-soft hover:border-ink hover:text-ink'"
						@click="toggle(tech)"
					>
						{{ tech }}
					</button>
				</div>
			</fieldset>
		</div>

		<div class="mt-8 flex min-h-11 flex-wrap items-center gap-x-6 gap-y-2">
			<p class="meta" role="status">{{ t('projects.results', { n: filtered.length }) }}</p>
			<button v-if="hasFilters" type="button" class="link h-11 text-[1rem]" @click="clear">{{ t('projects.clear') }}</button>
		</div>

		<!-- Results -->
		<div v-if="groups.length" class="mt-6 space-y-16">
			<section v-for="group in groups" :key="group.context" :aria-labelledby="`group-${group.context}`">
				<h2 :id="`group-${group.context}`" class="meta mb-3">{{ t(`projects.groups.${group.context}`) }}</h2>
				<ProjectList :projects="group.items" :start="group.start" />
			</section>
		</div>
		<div v-else class="mt-6 border-t border-rule py-16">
			<p class="text-[1.25rem] text-soft">{{ t('projects.noResults') }}</p>
			<button type="button" class="btn btn-quiet mt-6" @click="clear">{{ t('projects.clear') }}</button>
		</div>
	</div>
</template>
