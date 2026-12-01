<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import Arrow from '@/components/Arrow.vue'

const { t } = useI18n()
usePageTitle(() => t('notFound.title'))
</script>

<template>
	<div class="frame pt-20 sm:pt-28">
		<p class="meta">{{ t('notFound.code') }}</p>
		<h1 class="mt-4 max-w-[14ch] text-[clamp(2.75rem,7vw,5.5rem)] leading-[0.95] tracking-[-0.03em]">{{ t('notFound.title') }}</h1>
		<p class="mt-6 text-[1.375rem] text-soft">{{ t('notFound.text') }}</p>
		<RouterLink to="/" class="btn btn-quiet mt-10">
			<Arrow dir="back" />
			{{ t('notFound.home') }}
		</RouterLink>
	</div>
</template>
