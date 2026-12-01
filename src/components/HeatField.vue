<script setup lang="ts">
/**
 * A heated plate: the 2D heat equation ∂ₜu = αΔu solved live with the explicit five-point scheme
 * (FTCS, Dirichlet boundaries), drawn as isotherms extracted by marching squares.
 * Two slow sources drift across the plate; the pointer adds a third one.
 * Pauses off-screen and in background tabs, and draws a single still frame for reduced motion.
 */
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { theme } from '@/composables/useTheme'
import { contour } from '@/lib/contours'

const props = withDefaults(defineProps<{ label: string; aspect?: number; interactive?: boolean }>(), {
	aspect: 1.2,
	interactive: true,
})

const wrapper = ref<HTMLDivElement>()
const canvas = ref<HTMLCanvasElement>()

/* Numerics */
const NX = 112
const NY = Math.round(NX / props.aspect)
const R = 0.24 // r = αΔt/Δx², the explicit 2D scheme is stable for r ≤ 1/4
const DECAY = 0.00045 // heat loss through the faces of the plate, keeps the field bounded
const HEAT = 0.05
const STEPS_PER_FRAME = 3
const LEVELS = 12

let u = new Float32Array(NX * NY)
let next = new Float32Array(NX * NY)

/* Drawing */
const PAD = { left: 30, right: 6, top: 6, bottom: 24 }
let ctx: CanvasRenderingContext2D | null = null
let cssWidth = 0
let cssHeight = 0
let scale = 1 // smoothed maximum of u, so the isotherm levels follow the field without flicker
let palette = { ink: '#1c1a17', paper: '#f3efe6', mute: '#6b655a', rule: '#d5cdbd', accent: '#b03a1c' }
let levelColors: string[] = []

/* State */
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
let raf = 0
let lastTime = 0
let simTime = 0
let onScreen = false
const pointer = { x: 0.5, y: 0.5, active: false, until: 0 }

function sources(t: number) {
	const list = [
		{ x: 0.5 + 0.3 * Math.sin(t * 0.00021 + 0.4), y: 0.5 + 0.27 * Math.sin(t * 0.00029 + 1.3), a: 1 },
		{ x: 0.5 + 0.31 * Math.cos(t * 0.00016 + 2.1), y: 0.5 + 0.29 * Math.sin(t * 0.00025 + 4.0), a: 0.75 },
	]
	if (pointer.active) list.push({ x: pointer.x, y: pointer.y, a: 1.8 })
	return list
}

function step(t: number) {
	for (let j = 1; j < NY - 1; j++) {
		const row = j * NX
		for (let i = 1; i < NX - 1; i++) {
			const k = row + i
			const c = u[k]!
			next[k] = c + R * (u[k - 1]! + u[k + 1]! + u[k - NX]! + u[k + NX]! - 4 * c) - DECAY * c
		}
	}
	// Gaussian sources, about three cells wide
	for (const s of sources(t)) {
		const cx = s.x * (NX - 1)
		const cy = s.y * (NY - 1)
		for (let j = Math.max(1, Math.floor(cy - 6)); j <= Math.min(NY - 2, Math.ceil(cy + 6)); j++) {
			for (let i = Math.max(1, Math.floor(cx - 6)); i <= Math.min(NX - 2, Math.ceil(cx + 6)); i++) {
				const d2 = (i - cx) ** 2 + (j - cy) ** 2
				next[j * NX + i]! += s.a * HEAT * Math.exp(-d2 / 6)
			}
		}
	}
	;[u, next] = [next, u]
}

/* Colours */
const hexToRgb = (hex: string) => {
	const h = hex.replace('#', '')
	const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16)
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const
}
const mix = (a: string, b: string, t: number) => {
	const [r1, g1, b1] = hexToRgb(a)
	const [r2, g2, b2] = hexToRgb(b)
	return `rgb(${Math.round(r1 + (r2 - r1) * t)} ${Math.round(g1 + (g2 - g1) * t)} ${Math.round(b1 + (b2 - b1) * t)})`
}

function readPalette() {
	const style = getComputedStyle(document.documentElement)
	const v = (name: string) => style.getPropertyValue(name).trim()
	palette = { ink: v('--ink'), paper: v('--paper'), mute: v('--mute'), rule: v('--rule-strong'), accent: v('--accent') }
	// Opaque colours (no alpha), so segments that meet do not leave darker dots
	levelColors = Array.from({ length: LEVELS }, (_, k) =>
		k >= LEVELS - 2 ? palette.accent : mix(palette.paper, palette.ink, 0.28 + 0.6 * (k / (LEVELS - 1))),
	)
}

function draw() {
	if (!ctx || !cssWidth) return
	const w = cssWidth
	const h = cssHeight
	ctx.clearRect(0, 0, w, h)

	const plotW = w - PAD.left - PAD.right
	const plotH = h - PAD.top - PAD.bottom
	const sx = plotW / (NX - 1)
	const sy = plotH / (NY - 1)

	let max = 0
	for (let k = 0; k < u.length; k++) if (u[k]! > max) max = u[k]!
	scale += (max - scale) * 0.05

	ctx.lineWidth = 1
	ctx.lineJoin = 'round'
	ctx.lineCap = 'round'
	for (let k = 0; k < LEVELS; k++) {
		const path = new Path2D()
		// Quadratic spacing: more isotherms in the wide, cool part of the plate
		contour(u, NX, NY, scale * ((k + 1) / (LEVELS + 1)) ** 2, (x1, y1, x2, y2) => {
			path.moveTo(PAD.left + x1 * sx, PAD.top + y1 * sy)
			path.lineTo(PAD.left + x2 * sx, PAD.top + y2 * sy)
		})
		ctx.strokeStyle = levelColors[k]!
		ctx.lineWidth = k >= LEVELS - 2 ? 1.4 : 1
		ctx.stroke(path)
	}

	// Frame and ticks, like a plot in a paper
	ctx.strokeStyle = palette.rule
	ctx.lineWidth = 1
	ctx.strokeRect(PAD.left + 0.5, PAD.top + 0.5, plotW - 1, plotH - 1)
	ctx.fillStyle = palette.mute
	ctx.font = '10.5px "JetBrains Mono Variable", ui-monospace, monospace'
	ctx.textBaseline = 'top'
	ctx.textAlign = 'center'
	const ticks = [0, 0.25, 0.5, 0.75, 1]
	ctx.beginPath()
	for (const t of ticks) {
		const x = Math.round(PAD.left + t * plotW) + 0.5
		ctx.moveTo(x, PAD.top + plotH)
		ctx.lineTo(x, PAD.top + plotH + 4)
		if (t * 2 === Math.round(t * 2)) ctx.fillText(String(t), Math.min(Math.max(x, PAD.left + 6), w - 8), PAD.top + plotH + 7)
		const y = Math.round(PAD.top + (1 - t) * plotH) + 0.5
		ctx.moveTo(PAD.left - 4, y)
		ctx.lineTo(PAD.left, y)
	}
	ctx.stroke()
	ctx.textAlign = 'right'
	ctx.textBaseline = 'middle'
	for (const t of [0, 0.5, 1]) ctx.fillText(String(t), PAD.left - 7, Math.min(Math.max(PAD.top + (1 - t) * plotH, PAD.top + 6), PAD.top + plotH - 6))

	// Pointer marker
	if (pointer.active) {
		const px = PAD.left + pointer.x * plotW
		const py = PAD.top + pointer.y * plotH
		ctx.strokeStyle = palette.accent
		ctx.beginPath()
		ctx.arc(px, py, 5, 0, Math.PI * 2)
		ctx.moveTo(px - 9, py)
		ctx.lineTo(px - 6, py)
		ctx.moveTo(px + 6, py)
		ctx.lineTo(px + 9, py)
		ctx.moveTo(px, py - 9)
		ctx.lineTo(px, py - 6)
		ctx.moveTo(px, py + 6)
		ctx.lineTo(px, py + 9)
		ctx.stroke()
	}
}

function frame(now: number) {
	const dt = lastTime ? Math.min(now - lastTime, 50) : 16
	lastTime = now
	simTime += dt
	if (pointer.active && pointer.until && now > pointer.until) pointer.active = false
	for (let s = 0; s < STEPS_PER_FRAME; s++) step(simTime)
	draw()
	raf = requestAnimationFrame(frame)
}

function start() {
	if (raf || reduceMotion || !onScreen || document.hidden) return
	lastTime = 0
	raf = requestAnimationFrame(frame)
}

function stop() {
	cancelAnimationFrame(raf)
	raf = 0
}

function resize() {
	const el = wrapper.value
	const cv = canvas.value
	if (!el || !cv || !ctx) return
	const dpr = Math.min(window.devicePixelRatio || 1, 2)
	cssWidth = el.clientWidth
	cssHeight = Math.round(cssWidth / props.aspect) + PAD.bottom
	cv.style.height = `${cssHeight}px`
	cv.width = Math.round(cssWidth * dpr)
	cv.height = Math.round(cssHeight * dpr)
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
	draw()
}

/* Pointer: hover with a mouse, tap or drag with a finger */
function toUnit(e: PointerEvent) {
	const rect = canvas.value!.getBoundingClientRect()
	const plotW = rect.width - PAD.left - PAD.right
	const plotH = rect.height - PAD.top - PAD.bottom
	pointer.x = Math.min(1, Math.max(0, (e.clientX - rect.left - PAD.left) / plotW))
	pointer.y = Math.min(1, Math.max(0, (e.clientY - rect.top - PAD.top) / plotH))
}
function onPointerMove(e: PointerEvent) {
	toUnit(e)
	pointer.active = true
	pointer.until = e.pointerType === 'mouse' ? 0 : performance.now() + 1500
}
function onPointerLeave(e: PointerEvent) {
	if (e.pointerType === 'mouse') pointer.active = false
}

const onVisibility = () => (document.hidden ? stop() : start())
let resizeObserver: ResizeObserver | undefined
let intersectionObserver: IntersectionObserver | undefined

onMounted(() => {
	ctx = canvas.value?.getContext('2d') ?? null
	if (!ctx) return
	readPalette()

	// Start from a developed field rather than a cold plate
	const warmup = reduceMotion ? 900 : 420
	for (let s = 0; s < warmup; s++) {
		simTime += 16 / STEPS_PER_FRAME
		step(simTime)
	}
	scale = u.reduce((m, v) => Math.max(m, v), 0)

	resizeObserver = new ResizeObserver(() => requestAnimationFrame(resize))
	resizeObserver.observe(wrapper.value!)
	intersectionObserver = new IntersectionObserver(([entry]) => {
		onScreen = !!entry?.isIntersecting
		if (onScreen) start()
		else stop()
	})
	intersectionObserver.observe(wrapper.value!)
	document.addEventListener('visibilitychange', onVisibility)
	// Ticks use the mono font: redraw once it has loaded
	document.fonts?.ready.then(draw)
})

onBeforeUnmount(() => {
	stop()
	resizeObserver?.disconnect()
	intersectionObserver?.disconnect()
	document.removeEventListener('visibilitychange', onVisibility)
})

watch(theme, () =>
	requestAnimationFrame(() => {
		readPalette()
		draw()
	}),
)
</script>

<template>
	<div ref="wrapper" class="w-full" dir="ltr">
		<canvas
			ref="canvas"
			role="img"
			:aria-label="label"
			class="block w-full"
			:class="interactive && !reduceMotion && 'cursor-crosshair touch-pan-y'"
			@pointermove="interactive && !reduceMotion && onPointerMove($event)"
			@pointerdown="interactive && !reduceMotion && onPointerMove($event)"
			@pointerleave="onPointerLeave"
		/>
	</div>
</template>
