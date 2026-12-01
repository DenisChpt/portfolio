<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { LOCALES, setLocale, type LocaleCode } from '@/i18n'

const { t, locale } = useI18n()

const onChange = (event: Event) => setLocale((event.target as HTMLSelectElement).value as LocaleCode)
</script>

<template>
	<!-- A native select stays the most usable control on every device; it is laid invisibly over a compact label -->
	<label
		class="relative grid h-11 min-w-11 place-items-center rounded-[2px] px-2 text-soft transition-colors focus-within:outline-2 focus-within:outline-offset-3 focus-within:outline-accent hover:text-accent"
	>
		<span class="sr-only">{{ t('a11y.language') }}</span>
		<span class="meta text-current uppercase" aria-hidden="true">{{ locale }}</span>
		<select
			class="absolute inset-0 cursor-pointer appearance-none opacity-0 focus-visible:outline-none"
			:value="locale"
			@change="onChange"
		>
			<option v-for="l in LOCALES" :key="l.code" :value="l.code" :lang="l.code">{{ l.name }}</option>
		</select>
	</label>
</template>
