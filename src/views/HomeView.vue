<script setup lang="ts">
import { computed } from 'vue'
import { useI18n, Translation as I18nT } from 'vue-i18n'
import { useProjects } from '@/composables/useProjects'
import { usePeriod } from '@/composables/usePeriod'
import { usePageTitle } from '@/composables/usePageTitle'
import { EDUCATION, EXPERIENCE } from '@/content/career'
import { config } from '@/config'
import HeatField from '@/components/HeatField.vue'
import MathFormula from '@/components/MathFormula.vue'
import ProjectList from '@/components/ProjectList.vue'
import SectionHead from '@/components/SectionHead.vue'
import CopyButton from '@/components/CopyButton.vue'
import Arrow from '@/components/Arrow.vue'

const { t } = useI18n()
const { projects } = useProjects()
const period = usePeriod()
usePageTitle()

const featured = computed(() =>
	projects.value.filter((p) => p.featured).sort((a, b) => a.featured! - b.featured!),
)
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const background = computed(() => [
	...EXPERIENCE.map((e) => ({
		key: e.id,
		when: period(e),
		title: t(`about.experience.${e.id}.role`),
		where: e.company,
		note: t(`about.experience.${e.id}.type`),
	})),
	...EDUCATION.filter((e) => e.institution).map((e) => ({
		key: e.id,
		when: period(e),
		title: t(`about.education.${e.id}.degree`),
		where: e.institution!,
		note: '',
	})),
])
</script>

<template>
	<div class="frame">
		<!-- Hero -->
		<section class="grid items-end gap-x-14 gap-y-12 pt-14 pb-24 sm:pt-20 lg:grid-cols-12 lg:pt-24 lg:pb-32">
			<div class="lg:col-span-7">
				<p class="meta rise" style="--i: 0">{{ t('home.kicker') }}</p>
				<h1 class="rise mt-5 text-[clamp(3.25rem,8.4vw,7rem)] leading-[0.92] tracking-[-0.035em]" style="--i: 1">
					Denis Chaput
				</h1>
				<p class="rise mt-8 max-w-[34rem] text-[clamp(1.25rem,2.1vw,1.5rem)] leading-[1.45] text-soft" style="--i: 2">
					{{ t('home.lede') }}
				</p>
				<div class="rise mt-10 flex flex-wrap items-center gap-x-6 gap-y-4" style="--i: 3">
					<RouterLink to="/projects" class="btn btn-primary">
						{{ t('home.ctaProjects') }}
						<Arrow />
					</RouterLink>
					<RouterLink to="/contact" class="btn btn-quiet">{{ t('home.ctaContact') }}</RouterLink>
				</div>
			</div>

			<figure class="rise lg:col-span-5" style="--i: 4" aria-describedby="fig-heat">
				<HeatField :label="t('home.figureLabel')" :aspect="1.15" />
				<figcaption id="fig-heat" class="mt-3 text-[0.9375rem] leading-snug text-mute">
					<span class="meta me-2 text-ink">Fig. 1</span>
					<I18nT :keypath="reduceMotion ? 'home.figureCaptionStatic' : 'home.figureCaption'" tag="span" scope="global">
						<template #formula><MathFormula name="heat" class="text-soft" /></template>
					</I18nT>
				</figcaption>
			</figure>
		</section>

		<!-- 1. Selected work -->
		<section aria-labelledby="work" class="pb-24">
			<SectionHead :n="1" :title="t('home.work')" id="work">
				<RouterLink to="/projects" class="link inline-flex items-center gap-2">
					{{ t('home.allProjects') }} ({{ projects.length }})
					<Arrow />
				</RouterLink>
			</SectionHead>
			<ProjectList :projects="featured" />
		</section>

		<!-- 2. Background -->
		<section aria-labelledby="background" class="pb-24">
			<SectionHead :n="2" :title="t('home.background')" id="background">
				<RouterLink to="/about" class="link inline-flex items-center gap-2">
					{{ t('home.aboutMore') }}
					<Arrow />
				</RouterLink>
			</SectionHead>
			<ul>
				<li v-for="item in background" :key="item.key" class="sheet border-b border-rule py-5 first:border-t">
					<p class="meta pt-1">{{ item.when }}</p>
					<p>
						<span class="text-[1.25rem]">{{ item.title }}</span>
						<span class="text-mute"> — {{ item.where }}</span>
						<span v-if="item.note" class="meta ms-3">{{ item.note }}</span>
					</p>
				</li>
			</ul>
		</section>

		<!-- 3. Contact -->
		<section aria-labelledby="contact">
			<SectionHead :n="3" :title="t('home.contact')" id="contact" />
			<div class="sheet">
				<div class="hidden lg:block" />
				<div>
					<!-- The form link sits in the sentence; GitHub and LinkedIn are in the footer just below -->
					<I18nT keypath="home.contactLead" tag="p" scope="global" class="max-w-[34rem] text-soft">
						<template #form>
							<RouterLink to="/contact" class="link">{{ t('home.contactForm') }}</RouterLink>
						</template>
					</I18nT>
					<p class="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
						<a :href="`mailto:${config.email}`" class="link text-[clamp(1.375rem,2.6vw,1.75rem)] leading-tight tracking-[-0.01em]" dir="ltr">
							{{ config.email }}
						</a>
						<CopyButton :text="config.email" />
					</p>
				</div>
			</div>
		</section>
	</div>
</template>
