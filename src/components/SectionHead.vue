<script setup lang="ts">
/** Numbered section rule, as in a report: the number sits in the margin column, the title in the text column */
defineProps<{ n: number; title: string; id?: string }>()
</script>

<template>
	<div class="sheet mb-6 border-t border-ink pt-4">
		<span class="meta hidden pt-2.5 lg:block" aria-hidden="true">§ {{ n }}</span>
		<div class="flex flex-wrap items-baseline gap-x-6 gap-y-2">
			<h2 :id="id" class="text-[1.75rem] leading-tight tracking-[-0.01em]">{{ title }}</h2>
			<div v-if="$slots.default" class="ms-auto"><slot /></div>
		</div>
	</div>
</template>
