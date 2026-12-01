<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useProjects } from '@/composables/useProjects'
import { usePageTitle } from '@/composables/usePageTitle'
import MathFormula from '@/components/MathFormula.vue'
import ProjectFigure from '@/components/figures/ProjectFigure.vue'
import Arrow from '@/components/Arrow.vue'
import NotFoundView from './NotFoundView.vue'

const props = defineProps<{ slug: string }>()

const { t } = useI18n()
const { projects } = useProjects()

const index = computed(() => projects.value.findIndex((p) => p.slug === props.slug))
const project = computed(() => projects.value[index.value])
const previous = computed(() => projects.value[index.value - 1])
const next = computed(() => projects.value[index.value + 1])
const number = (i: number) => String(i + 1).padStart(2, '0')
const sourceLabel = (url: string) => url.replace(/^https?:\/\/(www\.)?github\.com\//, '')

usePageTitle(() => project.value?.title)
</script>

<template>
	<NotFoundView v-if="!project" />

	<article v-else :key="project.slug" class="frame pt-8 sm:pt-12">
		<nav class="meta flex items-center justify-between">
			<RouterLink to="/projects" class="inline-flex h-11 items-center gap-2 transition-colors hover:text-accent">
				<Arrow dir="back" />
				{{ t('project.back') }}
			</RouterLink>
			<span aria-hidden="true">{{ number(index) }} / {{ number(projects.length - 1) }}</span>
		</nav>

		<header class="mt-8 sm:mt-12">
			<p class="meta">{{ t(`context.${project.context}`) }} · {{ t(`status.${project.status}`) }}</p>
			<h1 class="mt-4 text-[clamp(3rem,8vw,6.5rem)] leading-[0.92] tracking-[-0.035em]">{{ project.title }}</h1>
			<p class="mt-4 text-[clamp(1.25rem,2.2vw,1.625rem)] italic text-mute">{{ project.kind }}</p>
		</header>

		<!-- The defining equation, only for projects that are mathematical at heart -->
		<div v-if="project.formula" class="sheet mt-12 border-y border-rule py-8 sm:py-10">
			<p class="meta lg:pt-3">{{ t('project.equation') }}</p>
			<div class="text-[clamp(1.15rem,2.6vw,1.6rem)] text-ink">
				<MathFormula :name="project.formula" block />
			</div>
		</div>

		<div class="sheet gap-y-10" :class="project.formula ? 'mt-12' : 'mt-12 border-t border-rule pt-10 sm:pt-12'">
			<dl class="meta grid grid-cols-[auto_1fr] content-start gap-x-6 gap-y-3 lg:grid-cols-1 lg:gap-y-1">
				<dt>{{ t('project.status') }}</dt>
				<dd class="text-soft lg:mb-4">{{ t(`status.${project.status}`) }}</dd>
				<dt>{{ t('project.context') }}</dt>
				<dd class="text-soft lg:mb-4">{{ t(`context.${project.context}`) }}</dd>
				<dt>{{ t('project.stack') }}</dt>
				<dd class="text-soft lg:mb-4">
					<ul>
						<li v-for="tech in project.tech" :key="tech">{{ tech }}</li>
					</ul>
				</dd>
				<template v-if="project.sourceUrl">
					<dt>{{ t('project.source') }}</dt>
					<dd>
						<a :href="project.sourceUrl" class="link inline-flex items-center gap-1 break-words text-soft">
							{{ sourceLabel(project.sourceUrl) }}
							<Arrow dir="out" />
						</a>
					</dd>
				</template>
			</dl>

			<div>
				<p class="max-w-[38rem] text-[clamp(1.3rem,2vw,1.5rem)] leading-[1.45]">{{ project.summary }}</p>
				<div class="prose mt-8">
					<p>{{ project.description }}</p>
				</div>

				<figure v-if="project.figure" class="mt-14 max-w-[44rem]">
					<ProjectFigure :figure="project.figure" :caption-id="`fig-${project.slug}`" :label="project.title" />
					<figcaption :id="`fig-${project.slug}`" class="mt-4 text-[0.9375rem] leading-snug text-mute">
						<span class="meta me-2 text-ink">{{ t('project.figure') }} 1</span>
						{{ project.caption }}
					</figcaption>
				</figure>

				<video
					v-if="project.video"
					:src="project.video"
					class="mt-14 w-full max-w-[44rem] border border-rule"
					controls
					playsinline
					preload="metadata"
				/>
			</div>
		</div>

		<!-- Previous / next -->
		<nav class="mt-24 grid gap-px border-t border-ink sm:grid-cols-2" :aria-label="t('nav.projects')">
			<RouterLink
				v-if="previous"
				:to="{ name: 'project', params: { slug: previous.slug } }"
				class="group flex flex-col gap-1 py-6 pe-6 transition-colors hover:text-accent"
			>
				<span class="meta inline-flex items-center gap-2"><Arrow dir="back" /> {{ t('project.previous') }}</span>
				<span class="text-[1.5rem] leading-tight">{{ previous.title }}</span>
			</RouterLink>
			<span v-else />
			<RouterLink
				v-if="next"
				:to="{ name: 'project', params: { slug: next.slug } }"
				class="group flex flex-col gap-1 border-t border-rule py-6 transition-colors hover:text-accent sm:items-end sm:border-t-0 sm:ps-6 sm:text-end"
			>
				<span class="meta inline-flex items-center gap-2">{{ t('project.next') }} <Arrow /></span>
				<span class="text-[1.5rem] leading-tight">{{ next.title }}</span>
			</RouterLink>
		</nav>
	</article>
</template>
