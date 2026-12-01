<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { theme, toggleTheme } from '@/composables/useTheme'

const { t } = useI18n()
</script>

<template>
	<button
		type="button"
		class="grid size-11 place-items-center rounded-[2px] text-soft transition-colors hover:text-accent"
		:aria-label="theme === 'dark' ? t('a11y.toLight') : t('a11y.toDark')"
		:title="theme === 'dark' ? t('a11y.toLight') : t('a11y.toDark')"
		@click="toggleTheme"
	>
		<!-- Half-filled disc: the filled half turns with the theme -->
		<svg viewBox="0 0 20 20" class="size-[1.15rem] transition-transform duration-500" :class="theme === 'dark' && 'rotate-180'" aria-hidden="true">
			<circle cx="10" cy="10" r="8.25" fill="none" stroke="currentColor" stroke-width="1.5" />
			<path d="M10 1.75a8.25 8.25 0 0 1 0 16.5z" fill="currentColor" />
		</svg>
	</button>
</template>
