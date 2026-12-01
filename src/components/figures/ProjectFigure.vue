<script setup lang="ts">
import { computed, defineAsyncComponent, type Component } from 'vue'
import type { FigureKey } from '@/content/projects'
import HeatField from '@/components/HeatField.vue'

const props = defineProps<{ figure: FigureKey; captionId: string; label: string }>()

const figures: Record<Exclude<FigureKey, 'heat'>, Component> = {
	persistence: defineAsyncComponent(() => import('./FigPersistence.vue')),
	sphere: defineAsyncComponent(() => import('./FigSphere.vue')),
	architecture: defineAsyncComponent(() => import('./FigArchitecture.vue')),
}

const component = computed(() => (props.figure === 'heat' ? undefined : figures[props.figure]))
</script>

<template>
	<HeatField v-if="figure === 'heat'" :label="label" :aspect="1.9" />
	<component :is="component" v-else :labelledby="captionId" />
</template>
