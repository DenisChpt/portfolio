<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePeriod } from '@/composables/usePeriod'
import { usePageTitle } from '@/composables/usePageTitle'
import { useProjects } from '@/composables/useProjects'
import { EDUCATION, EXPERIENCE, LANGUAGES, projectsUsing } from '@/content/career'
import SectionHead from '@/components/SectionHead.vue'

const { t, tm, rt } = useI18n()
const period = usePeriod()
const { bySlug } = useProjects()
usePageTitle(() => t('about.title'))

const fields = computed(() => (tm('about.fields') as unknown[]).map((f) => rt(f as Parameters<typeof rt>[0])))
const languages = computed(() =>
	LANGUAGES.map((l) => ({
		...l,
		projects: projectsUsing(l.name)
			.map((slug) => bySlug(slug))
			.filter((p) => p !== undefined),
	})),
)
</script>

<template>
	<div class="frame pt-14 sm:pt-20">
		<header class="sheet gap-y-8">
			<h1 class="text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] tracking-[-0.03em] lg:col-span-2">{{ t('about.title') }}</h1>
			<dl class="meta grid content-start grid-cols-[auto_1fr] gap-x-6 gap-y-1 lg:grid-cols-1 lg:pt-2">
				<dt>{{ t('about.facts.title') }}</dt>
				<dd class="text-soft lg:mb-4">{{ t('about.facts.titleValue') }}</dd>
				<dt>{{ t('about.facts.basedIn') }}</dt>
				<dd class="text-soft">{{ t('about.facts.basedInValue') }}</dd>
			</dl>
			<p class="max-w-[40rem] text-[clamp(1.3rem,2.3vw,1.625rem)] leading-[1.45] text-soft">{{ t('about.lede') }}</p>
		</header>

		<section aria-labelledby="experience" class="mt-24">
			<SectionHead :n="1" :title="t('about.experienceTitle')" id="experience" />
			<ol>
				<li v-for="item in EXPERIENCE" :key="item.id" class="sheet border-b border-rule py-7 first:border-t first:border-t-rule">
					<p class="meta pt-1.5">{{ period(item) }}</p>
					<div>
						<h3 class="text-[1.5rem] leading-tight">{{ t(`about.experience.${item.id}.role`) }}</h3>
						<p class="mt-1 text-mute">
							{{ item.company }} <span class="meta ms-2">{{ t(`about.experience.${item.id}.type`) }}</span>
						</p>
						<p class="mt-3 max-w-[40rem] text-soft">{{ t(`about.experience.${item.id}.description`) }}</p>
					</div>
				</li>
			</ol>
		</section>

		<section aria-labelledby="education" class="mt-24">
			<SectionHead :n="2" :title="t('about.educationTitle')" id="education" />
			<ol>
				<li v-for="item in EDUCATION" :key="item.id" class="sheet border-b border-rule py-7 first:border-t first:border-t-rule">
					<p class="meta pt-1.5">{{ period(item) }}</p>
					<div>
						<h3 class="text-[1.5rem] leading-tight">{{ t(`about.education.${item.id}.degree`) }}</h3>
						<p class="mt-1 text-mute">{{ item.institution ?? t(`about.education.${item.id}.institution`) }}</p>
						<p class="mt-3 max-w-[40rem] text-soft">{{ t(`about.education.${item.id}.description`) }}</p>
					</div>
				</li>
			</ol>
		</section>

		<section aria-labelledby="languages" class="mt-24">
			<SectionHead :n="3" :title="t('about.languagesTitle')" id="languages" />
			<div class="sheet">
				<p class="meta">{{ t('about.languagesNote') }}</p>
				<ul class="max-w-[44rem]">
					<li v-for="lang in languages" :key="lang.name" class="border-b border-rule py-4 first:border-t">
						<!-- Leader dots, as in a table of contents -->
						<p class="flex items-baseline gap-3">
							<span class="text-[1.375rem]">{{ lang.name }}</span>
							<span class="mb-[0.3em] flex-1 border-b border-dotted border-rule-strong" aria-hidden="true" />
							<span class="meta text-ink">{{ t(`about.levels.${lang.level}`) }}</span>
						</p>
						<p v-if="lang.projects.length" class="mt-1 text-[1rem] text-mute">
							<template v-for="(p, i) in lang.projects" :key="p.slug">
								<RouterLink :to="{ name: 'project', params: { slug: p.slug } }" class="link">{{ p.title }}</RouterLink>
								<span v-if="i < lang.projects.length - 1">, </span>
							</template>
						</p>
					</li>
				</ul>
			</div>
		</section>

		<section aria-labelledby="fields" class="mt-24">
			<SectionHead :n="4" :title="t('about.fieldsTitle')" id="fields" />
			<div class="sheet">
				<div class="hidden lg:block" />
				<ul class="grid max-w-[44rem] gap-x-10 sm:grid-cols-2">
					<li v-for="(field, i) in fields" :key="i" class="flex gap-4 border-b border-rule py-3 text-[1.1875rem]">
						<span class="meta pt-1" aria-hidden="true">{{ String.fromCharCode(97 + i) }}.</span>
						{{ field }}
					</li>
				</ul>
			</div>
		</section>
	</div>
</template>
