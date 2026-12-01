<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { Project } from '@/composables/useProjects'
import Arrow from './Arrow.vue'

withDefaults(defineProps<{ projects: Project[]; start?: number }>(), { start: 0 })

const { t } = useI18n()
const number = (i: number) => String(i).padStart(2, '0')
</script>

<template>
	<ol class="border-t border-rule">
		<li
			v-for="(project, i) in projects"
			:key="project.slug"
			class="group relative isolate grid gap-x-12 gap-y-3 border-b border-rule py-7 before:absolute before:inset-y-0 before:-inset-x-3 before:-z-10 before:bg-raised before:opacity-0 before:transition-opacity before:duration-200 hover:before:opacity-100 lg:grid-cols-[13rem_minmax(0,1fr)]"
		>
			<!-- Margin column: number and status -->
			<p class="meta flex gap-3 lg:flex-col lg:gap-0 lg:pt-2.5">
				<span aria-hidden="true">{{ number(start + i + 1) }}</span>
				<span>{{ t(`status.${project.status}`) }}</span>
			</p>

			<div>
				<h3 class="text-[1.75rem] leading-tight tracking-[-0.01em]">
					<!-- The link covers the whole row, but its accessible name is just the title -->
					<RouterLink
						:to="{ name: 'project', params: { slug: project.slug } }"
						class="inline-flex items-baseline gap-3 transition-colors group-hover:text-accent after:absolute after:-inset-x-3 after:inset-y-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
					>
						{{ project.title }}
						<Arrow class="text-[0.6em] opacity-0 transition-[opacity,translate] duration-200 group-hover:translate-x-1 group-hover:opacity-100 rtl:group-hover:-translate-x-1" />
					</RouterLink>
				</h3>
				<p class="mt-0.5 italic text-mute">{{ project.kind }}</p>
				<p class="mt-3 max-w-[38rem] text-soft">{{ project.summary }}</p>
				<p class="meta mt-3">{{ project.tech.join(' · ') }}</p>
			</div>
		</li>
	</ol>
</template>
