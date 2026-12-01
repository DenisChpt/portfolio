<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import LanguageSelect from './LanguageSelect.vue'
import ThemeToggle from './ThemeToggle.vue'

const { t } = useI18n()
const route = useRoute()

const links = [
	{ name: 'projects', path: '/projects' },
	{ name: 'about', path: '/about' },
	{ name: 'contact', path: '/contact' },
] as const

// A project page belongs to the Projects section
const section = computed(() => links.find((l) => route.path.startsWith(l.path))?.name)
</script>

<template>
	<header class="frame flex flex-wrap items-center gap-x-10 pt-4 pb-2 sm:pt-6">
		<RouterLink
			to="/"
			class="me-auto py-2 text-[1.375rem] leading-none tracking-[-0.01em] transition-colors hover:text-accent"
			:aria-label="t('a11y.home')"
		>
			Denis Chaput
		</RouterLink>

		<nav :aria-label="t('a11y.mainNav')" class="order-last -ms-2 w-full sm:order-none sm:ms-0 sm:w-auto">
			<ul class="flex gap-1 sm:gap-4">
				<li v-for="link in links" :key="link.name">
					<RouterLink
						:to="link.path"
						class="relative inline-flex h-11 items-center px-2 text-[1.0625rem] transition-colors"
						:class="section === link.name ? 'text-ink' : 'text-soft hover:text-ink'"
						:aria-current="route.path === link.path ? 'page' : undefined"
					>
						{{ t(`nav.${link.name}`) }}
						<span
							class="absolute inset-x-2 bottom-2 h-px origin-left bg-accent transition-transform duration-300"
							:class="section === link.name ? 'scale-x-100' : 'scale-x-0'"
							aria-hidden="true"
						/>
					</RouterLink>
				</li>
			</ul>
		</nav>

		<div class="-me-2 flex items-center">
			<LanguageSelect />
			<ThemeToggle />
		</div>
	</header>
</template>
