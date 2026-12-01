/**
 * Riemannian gradient descent on the unit sphere for f(x) = xᵀAx, A = diag(3, 2, 1), and an
 * orthographic view of the sphere that splits curves into their visible and hidden parts.
 */
export type V3 = [number, number, number]

export const A: V3 = [3, 2, 1]
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const scaleV = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s]
export const addV = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
export const unit = (a: V3) => scaleV(a, 1 / Math.sqrt(dot(a, a)))
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const slerp = (a: V3, b: V3, t: number) => unit(addV(scaleV(a, 1 - t), scaleV(b, t)))

/** Riemannian gradient: the Euclidean gradient projected onto the tangent plane at x */
export const riemannianGrad = (x: V3): V3 => {
	const g: V3 = [2 * A[0] * x[0], 2 * A[1] * x[1], 2 * A[2] * x[2]]
	return addV(g, scaleV(x, -dot(x, g)))
}

/** Gradient steps followed by the retraction x ↦ x / ‖x‖ */
export const iterates: V3[] = [unit([0.55, -0.62, 0.56])]
for (let k = 0; k < 11; k++) {
	const x = iterates[k]!
	iterates.push(unit(addV(x, scaleV(riemannianGrad(x), -0.075))))
}

/** The descent path along great-circle arcs between iterates */
export const pathPoints = iterates.flatMap((x, k) =>
	k === 0 ? [x] : [1, 2, 3, 4].map((s) => slerp(iterates[k - 1]!, x, s / 4)),
)

export const circle = (f: (t: number) => V3, n = 160) => Array.from({ length: n + 1 }, (_, i) => f((2 * Math.PI * i) / n))

/** Level sets f = c on the upper cap: (a₁ − a₃)x² + (a₂ − a₃)y² = c − a₃, for c between a₃ and a₂ */
export const levelSet = (s: number) => {
	const c = A[2] + s * (A[1] - A[2])
	const rx = Math.sqrt((c - A[2]) / (A[0] - A[2]))
	const ry = Math.sqrt((c - A[2]) / (A[1] - A[2]))
	return circle((t) => {
		const x = rx * Math.cos(t)
		const y = ry * Math.sin(t)
		return [x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y))]
	})
}
export const equator = circle((t) => [Math.cos(t), Math.sin(t), 0])

/** View: spin about z, then tilt the north pole toward the viewer; orthographic projection */
export function sphereView(cx: number, cy: number, r: number, spinDeg = 25, tiltDeg = -40) {
	const spin = (spinDeg * Math.PI) / 180
	const tilt = (tiltDeg * Math.PI) / 180
	const project = ([x, y, z]: V3) => {
		const x1 = x * Math.cos(spin) - y * Math.sin(spin)
		const y1 = x * Math.sin(spin) + y * Math.cos(spin)
		const y2 = y1 * Math.cos(tilt) - z * Math.sin(tilt)
		const z2 = y1 * Math.sin(tilt) + z * Math.cos(tilt)
		return { x: cx + r * x1, y: cy - r * y2, front: z2 >= 0 }
	}

	/** Splits a 3D curve into visible and hidden polylines */
	const trace = (points: V3[]) => {
		const front: string[] = []
		const back: string[] = []
		let current: string[] = []
		let side: boolean | null = null
		for (const p of points) {
			const q = project(p)
			if (side !== null && q.front !== side) {
				;(side ? front : back).push(current.join(' '))
				current = [current[current.length - 1]!]
			}
			side = q.front
			current.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`)
		}
		if (side !== null) (side ? front : back).push(current.join(' '))
		return { front, back }
	}

	return { project, trace }
}
