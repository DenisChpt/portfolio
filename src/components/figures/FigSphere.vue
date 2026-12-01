<script setup lang="ts">
/**
 * RiemannOpt: Riemannian gradient descent on the unit sphere for f(x) = xᵀAx, A = diag(3, 2, 1).
 * Level sets of f around the minimizer e₃, the tangent plane and gradient at x₀, and the iterates.
 */
import { addV, cross, equator as equatorCurve, iterates, levelSet, pathPoints, riemannianGrad, scaleV, sphereView, unit } from '@/lib/sphere'

defineProps<{ labelledby: string }>()

const CX = 240
const CY = 160
const R = 124
const { project, trace } = sphereView(CX, CY, R)

const levels = [0.07, 0.18, 0.32, 0.48, 0.66, 0.86].map((s) => trace(levelSet(s)))
const equator = trace(equatorCurve)
const path = trace(pathPoints)
const dots = iterates.map(project)

// Tangent plane at x₀, oriented along the descent direction
const x0 = iterates[0]!
const descent = unit(scaleV(riemannianGrad(x0), -1))
const side = unit(cross(x0, descent))
const corner = (a: number, b: number) => project(addV(x0, addV(scaleV(descent, a), scaleV(side, b))))
const planeCorners = [corner(-0.24, -0.24), corner(0.3, -0.24), corner(0.3, 0.24), corner(-0.24, 0.24)]
const plane = planeCorners.map((p) => `${p.x},${p.y}`).join(' ')
const planeLabel = planeCorners.reduce((a, b) => (b.y > a.y ? b : a))
const start = project(x0)
const last = dots[dots.length - 1]!
</script>

<template>
	<svg viewBox="0 0 480 300" class="h-auto w-full" role="img" :aria-labelledby="labelledby">
		<circle :cx="CX" :cy="CY" :r="R" class="fill-none stroke-rule-strong" />
		<polyline v-for="(p, i) in equator.back" :key="`eb${i}`" :points="p" class="fill-none stroke-rule" stroke-dasharray="2 4" />
		<polyline v-for="(p, i) in equator.front" :key="`ef${i}`" :points="p" class="fill-none stroke-rule-strong" />
		<g v-for="(level, k) in levels" :key="`l${k}`">
			<polyline v-for="(p, i) in level.back" :key="`b${i}`" :points="p" class="fill-none stroke-rule" stroke-dasharray="2 4" />
			<polyline v-for="(p, i) in level.front" :key="`f${i}`" :points="p" class="fill-none stroke-soft" stroke-width="0.9" />
		</g>

		<polygon :points="plane" class="fill-raised stroke-rule-strong" fill-opacity="0.85" />
		<polyline v-for="(p, i) in path.front" :key="`p${i}`" :points="p" class="fill-none stroke-accent" stroke-width="1.6" />
		<circle v-for="(d, i) in dots" :key="`d${i}`" :cx="d.x" :cy="d.y" :r="i === 0 ? 3.5 : 2.4" class="fill-paper stroke-accent" stroke-width="1.3" />

		<text :x="planeLabel.x + 4" :y="planeLabel.y + 16" class="halo fill-soft font-mono text-[11px]">T<tspan dy="3" class="text-[8px]">x₀</tspan><tspan dy="-3">S²</tspan></text>
		<text :x="start.x + 10" :y="start.y + 17" class="halo fill-accent font-mono text-[12px]">x<tspan dy="3" class="text-[9px]">0</tspan></text>
		<text :x="last.x - 8" :y="last.y - 8" text-anchor="end" class="halo fill-accent font-mono text-[12px]">x*</text>
	</svg>
</template>
