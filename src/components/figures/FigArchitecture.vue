<script setup lang="ts">
/** Wazuh AI Assistant: the containerized on-premise service */
defineProps<{ labelledby: string }>()

interface Box {
	id: string
	x: number
	y: number
	w: number
	label: string
	sub?: string
	sub2?: string
	strong?: boolean
}
const H = 38
const boxes: Box[] = [
	{ id: 'wazuh', x: 6, y: 34, w: 78, label: 'Wazuh' },
	{ id: 'nginx', x: 122, y: 34, w: 96, label: 'Nginx', sub: 'TLS' },
	{ id: 'api', x: 250, y: 34, w: 96, label: 'REST API', strong: true },
	{ id: 'llm', x: 376, y: 34, w: 92, label: 'LLM', sub: 'TinyLlama · Qwen', sub2: 'Mistral 7B' },
	{ id: 'redis', x: 140, y: 160, w: 90, label: 'Redis' },
	{ id: 'pg', x: 248, y: 160, w: 100, label: 'PostgreSQL' },
	{ id: 'qdrant', x: 366, y: 160, w: 102, label: 'Qdrant', sub: 'CVE' },
]
const mid = (b: Box) => b.y + H / 2
const get = (id: string) => boxes.find((b) => b.id === id)!
const api = get('api')
const horizontal = [
	['wazuh', 'nginx'],
	['nginx', 'api'],
	['api', 'llm'],
].map(([a, b]) => ({ x1: get(a!).x + get(a!).w, x2: get(b!).x, y: mid(get(a!)) }))
const BUS = 120
const down = ['redis', 'pg', 'qdrant'].map((id) => get(id).x + get(id).w / 2)
</script>

<template>
	<svg viewBox="0 0 480 250" class="h-auto w-full" role="img" :aria-labelledby="labelledby">
		<defs>
			<marker id="arch-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
				<path d="M1 1 9 5 1 9" fill="none" class="stroke-ink" stroke-width="1.4" />
			</marker>
		</defs>

		<!-- On-premise boundary -->
		<rect x="108" y="8" width="368" height="222" class="fill-none stroke-rule-strong" stroke-dasharray="4 4" />
		<text x="116" y="244" class="fill-mute font-mono text-[11px]">Docker · on-premise</text>

		<line v-for="(l, i) in horizontal" :key="`h${i}`" :x1="l.x1" :x2="l.x2 - 2" :y1="l.y" :y2="l.y" class="stroke-ink" marker-end="url(#arch-arrow)" />
		<polyline :points="`${api.x + api.w / 2},${api.y + H} ${api.x + api.w / 2},${BUS}`" class="fill-none stroke-ink" />
		<line :x1="down[0]" :x2="down[2]" :y1="BUS" :y2="BUS" class="stroke-ink" />
		<line v-for="(dx, i) in down" :key="`d${i}`" :x1="dx" :x2="dx" :y1="BUS" :y2="158" class="stroke-ink" marker-end="url(#arch-arrow)" />

		<g v-for="b in boxes" :key="b.id">
			<rect :x="b.x" :y="b.y" :width="b.w" :height="H" :class="b.strong ? 'fill-ink' : 'fill-paper stroke-ink'" />
			<text :x="b.x + b.w / 2" :y="mid(b) + 4.5" text-anchor="middle" class="font-mono text-[12.5px]" :class="b.strong ? 'fill-paper' : 'fill-ink'">{{ b.label }}</text>
			<text v-if="b.sub" :x="b.x + b.w / 2" :y="b.y + H + 15" text-anchor="middle" class="fill-mute font-mono text-[10px]">{{ b.sub }}</text>
			<text v-if="b.sub2" :x="b.x + b.w / 2" :y="b.y + H + 28" text-anchor="middle" class="fill-mute font-mono text-[10px]">{{ b.sub2 }}</text>
		</g>
	</svg>
</template>
