<script setup lang="ts">
import { inline, display } from 'virtual:formulas'
import type { FormulaKey } from '@/content/formulas'

/** A formula pre-rendered by KaTeX at build time (trusted HTML, no user input) */
defineProps<{ name: FormulaKey; block?: boolean }>()
</script>

<template>
	<span v-if="!block" class="formula" dir="ltr" v-html="inline[name]" />
	<div v-else class="formula overflow-x-auto" dir="ltr" v-html="display[name]" />
</template>
