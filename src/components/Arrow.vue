<script setup lang="ts">
/** Thin arrow drawn in SVG so it renders the same in every font; flips in right-to-left pages */
defineProps<{ dir?: 'forward' | 'back' | 'out' }>()
</script>

<template>
	<svg
		class="inline-block h-[0.8em] w-[0.8em] shrink-0 align-[-0.05em]"
		:class="dir !== 'out' && 'flip-rtl'"
		viewBox="0 0 16 16"
		fill="none"
		stroke="currentColor"
		stroke-width="1.4"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path v-if="dir === 'out'" d="M5 11 11 5M6 5h5v5" />
		<path v-else-if="dir === 'back'" d="M13 8H3M7 4 3 8l4 4" />
		<path v-else d="M3 8h10M9 4l4 4-4 4" />
	</svg>
</template>
