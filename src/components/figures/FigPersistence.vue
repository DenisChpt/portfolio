<script setup lang="ts">
/** Synaplex: a noisy circle, its Vietoris–Rips complex at one scale, and its real persistence barcode */
import { noisyCircle, ripsBarcode, type Point } from '@/lib/persistence'

defineProps<{ labelledby: string }>()

const N = 16
const cloud: Point[] = noisyCircle(N, 7)

const bars = ripsBarcode(cloud)
const h0 = bars.filter((b) => b.dim === 0)
const h1 = bars.filter((b) => b.dim === 1)
// A scale inside the lifetime of the H₁ class: the ring is closed, the hole not yet filled
const loop = h1[0]!
const EPS = loop.birth + 0.4 * (loop.death - loop.birth)

const dist = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
const P = cloud.map(([x, y]) => [110 + 84 * x, 125 - 84 * y] as const)
const edges: [number, number][] = []
const triangles: [number, number, number][] = []
for (let i = 0; i < N; i++)
	for (let j = i + 1; j < N; j++) {
		if (dist(cloud[i]!, cloud[j]!) > EPS) continue
		edges.push([i, j])
		for (let k = j + 1; k < N; k++)
			if (dist(cloud[i]!, cloud[k]!) <= EPS && dist(cloud[j]!, cloud[k]!) <= EPS) triangles.push([i, j, k])
	}
const pt = (i: number) => P[i]!.join(',')

const MAX = 2
const X0 = 262
const X1 = 462
const x = (v: number) => X0 + (Math.min(v, MAX) / MAX) * (X1 - X0)
const rowY = (i: number) => 24 + i * 9.5
const h1Y = rowY(h0.length) + 16
const axisY = h1Y + 18
</script>

<template>
	<svg viewBox="0 0 480 268" class="h-auto w-full" role="img" :aria-labelledby="labelledby">
		<!-- Complex at scale ε -->
		<polygon v-for="(t, i) in triangles" :key="`t${i}`" :points="`${pt(t[0])} ${pt(t[1])} ${pt(t[2])}`" class="fill-raised" />
		<line v-for="([a, b], i) in edges" :key="`e${i}`" :x1="P[a]![0]" :y1="P[a]![1]" :x2="P[b]![0]" :y2="P[b]![1]" class="stroke-soft" stroke-width="0.8" />
		<circle v-for="(p, i) in P" :key="`p${i}`" :cx="p[0]" :cy="p[1]" r="3" class="fill-ink" />
		<text x="110" y="254" text-anchor="middle" class="fill-mute font-mono text-[12px]">VR<tspan dy="3" class="text-[9px]">ε</tspan></text>

		<!-- Barcode -->
		<g class="font-mono text-[12px]">
			<text :x="X0 - 10" :y="rowY((h0.length - 1) / 2) + 4" text-anchor="end" class="fill-mute">H<tspan dy="3" class="text-[9px]">0</tspan></text>
			<text :x="X0 - 10" :y="h1Y + 4" text-anchor="end" class="fill-accent">H<tspan dy="3" class="text-[9px]">1</tspan></text>
		</g>
		<line v-for="(b, i) in h0" :key="`h0${i}`" :x1="x(b.birth)" :x2="x(b.death)" :y1="rowY(i)" :y2="rowY(i)" class="stroke-ink" stroke-width="3" />
		<path :d="`M${X1 + 2} ${rowY(0) - 4} l5 4 -5 4`" fill="none" class="stroke-ink" stroke-width="1.2" />
		<line v-for="(b, i) in h1" :key="`h1${i}`" :x1="x(b.birth)" :x2="x(b.death)" :y1="h1Y + i * 9.5" :y2="h1Y + i * 9.5" class="stroke-accent" stroke-width="3" />

		<!-- Scale axis and the ε of the complex on the left -->
		<line :x1="X0" :x2="X1" :y1="axisY" :y2="axisY" class="stroke-rule-strong" />
		<g v-for="v in [0, 0.5, 1, 1.5, 2]" :key="v">
			<line :x1="x(v)" :x2="x(v)" :y1="axisY" :y2="axisY + 4" class="stroke-rule-strong" />
			<text :x="x(v)" :y="axisY + 17" text-anchor="middle" class="fill-mute font-mono text-[11px]">{{ v }}</text>
		</g>
		<line :x1="x(EPS)" :x2="x(EPS)" :y1="12" :y2="axisY" class="stroke-accent" stroke-dasharray="3 3" />
		<text :x="x(EPS) + 5" y="16" class="fill-accent font-mono text-[12px]">ε</text>
	</svg>
</template>
