<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { config } from '@/config'

const { t } = useI18n()
const year = new Date().getFullYear()
</script>

<template>
	<footer class="frame mt-32 pb-10">
		<div class="grid gap-6 border-t border-rule pt-6 md:grid-cols-[1fr_auto]">
			<div class="space-y-1">
				<p>{{ config.name }} <span class="text-mute">— {{ t('contact.locationValue') }}</span></p>
				<p class="meta max-w-[46ch]">{{ t('footer.colophon') }}</p>
			</div>
			<ul class="flex flex-wrap gap-x-6 gap-y-2 md:justify-end">
				<li><a class="link" :href="`mailto:${config.email}`">{{ t('contact.email') }}</a></li>
				<li><a class="link" :href="config.github.url">GitHub</a></li>
				<li><a class="link" :href="config.linkedin.url">LinkedIn</a></li>
				<li><a class="link" :href="config.sourceUrl">{{ t('footer.source') }}</a></li>
			</ul>
		</div>
		<p class="meta mt-6">© {{ year }} {{ config.name }}</p>
	</footer>
</template>
