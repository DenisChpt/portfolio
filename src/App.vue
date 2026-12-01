<script setup lang="ts">
import { watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import { flushPendingScroll } from '@/router'

const { t } = useI18n()

watchEffect(() => {
	document.querySelector('meta[name="description"]')?.setAttribute('content', t('meta.description'))
})
</script>

<template>
	<a
		href="#main"
		class="fixed start-4 top-4 z-50 -translate-y-24 bg-ink px-4 py-3 text-paper transition-transform focus-visible:translate-y-0"
	>
		{{ t('a11y.skip') }}
	</a>

	<div class="flex min-h-dvh flex-col">
		<SiteHeader />
		<main id="main" tabindex="-1" class="flex-1 focus:outline-none">
			<RouterView v-slot="{ Component, route }">
				<Transition name="page" mode="out-in" @after-leave="flushPendingScroll">
					<component :is="Component" :key="route.path" />
				</Transition>
			</RouterView>
		</main>
		<SiteFooter />
	</div>
</template>

<style>
.page-enter-active {
	transition:
		opacity 0.28s ease-out,
		transform 0.28s var(--ease-out-quart);
}
.page-leave-active {
	transition: opacity 0.14s ease-in;
}
.page-enter-from {
	opacity: 0;
	transform: translateY(0.5rem);
}
.page-leave-to {
	opacity: 0;
}
</style>
