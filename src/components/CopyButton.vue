<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps<{ text: string }>()
const { t } = useI18n()
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copy() {
	try {
		await navigator.clipboard.writeText(props.text)
		copied.value = true
		clearTimeout(timer)
		timer = setTimeout(() => (copied.value = false), 2000)
	} catch {
		/* clipboard refused: the address stays selectable */
	}
}
</script>

<template>
	<button type="button" class="meta inline-flex h-11 items-center gap-2 rounded-[2px] border border-mute px-3 text-soft transition-colors hover:border-accent hover:text-accent" @click="copy">
		<svg viewBox="0 0 16 16" class="size-3.5" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
			<path v-if="copied" d="m3 8.5 3 3 7-7" stroke-linecap="round" stroke-linejoin="round" />
			<template v-else><rect x="5.5" y="5.5" width="8" height="8" rx="1" /><path d="M10.5 3.5v-1h-8v8h1" /></template>
		</svg>
		<span>{{ copied ? t('contact.copied') : t('contact.copy') }}</span>
		<span class="sr-only" role="status">{{ copied ? t('contact.copied') : '' }}</span>
	</button>
</template>
