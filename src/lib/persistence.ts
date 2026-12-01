/**
 * Persistent homology (dimensions 0 and 1) of the Vietoris–Rips filtration of a planar point cloud,
 * by the standard column reduction of the boundary matrix over Z/2.
 */
import { gaussian, seeded } from './random'

export type Point = readonly [number, number]

/** A noisy sample of the unit circle: n points, jittered in angle and radius */
export function noisyCircle(n: number, seed: number): Point[] {
	const rand = seeded(seed)
	return Array.from({ length: n }, (_, i) => {
		const angle = (2 * Math.PI * i) / n + 0.15 * gaussian(rand)
		const radius = 1 + 0.08 * gaussian(rand)
		return [radius * Math.cos(angle), radius * Math.sin(angle)] as const
	})
}

export interface Bar {
	dim: 0 | 1
	birth: number
	/** Infinity for a class that never dies */
	death: number
}

interface Simplex {
	vertices: number[]
	value: number
	dim: number
}

const dist = (p: Point, q: Point) => Math.hypot(p[0] - q[0], p[1] - q[1])

export function ripsBarcode(points: Point[]): Bar[] {
	const n = points.length
	const simplices: Simplex[] = []
	const edgeLength = (a: number, b: number) => dist(points[a]!, points[b]!)

	for (let i = 0; i < n; i++) simplices.push({ vertices: [i], value: 0, dim: 0 })
	for (let i = 0; i < n; i++)
		for (let j = i + 1; j < n; j++) simplices.push({ vertices: [i, j], value: edgeLength(i, j), dim: 1 })
	for (let i = 0; i < n; i++)
		for (let j = i + 1; j < n; j++)
			for (let k = j + 1; k < n; k++)
				simplices.push({
					vertices: [i, j, k],
					value: Math.max(edgeLength(i, j), edgeLength(i, k), edgeLength(j, k)),
					dim: 2,
				})

	// Filtration order: by value, faces before cofaces
	simplices.sort((s, t) => s.value - t.value || s.dim - t.dim)
	const index = new Map(simplices.map((s, i) => [s.vertices.join(','), i]))

	const boundary = (s: Simplex): number[] => {
		if (s.dim === 0) return []
		const faces = s.vertices.map((_, drop) => s.vertices.filter((__, i) => i !== drop).join(','))
		return faces.map((f) => index.get(f)!).sort((a, b) => a - b)
	}

	// Symmetric difference of two sorted index lists (addition over Z/2)
	const add = (a: number[], b: number[]) => {
		const out: number[] = []
		let i = 0
		let j = 0
		while (i < a.length || j < b.length) {
			if (j >= b.length || (i < a.length && a[i]! < b[j]!)) out.push(a[i++]!)
			else if (i >= a.length || b[j]! < a[i]!) out.push(b[j++]!)
			else {
				i++
				j++
			}
		}
		return out
	}

	const reduced: number[][] = []
	const columnWithLow = new Map<number, number>()
	const paired = new Set<number>()
	const bars: Bar[] = []

	simplices.forEach((s, j) => {
		let column = boundary(s)
		while (column.length) {
			const low = column[column.length - 1]!
			const other = columnWithLow.get(low)
			if (other === undefined) break
			column = add(column, reduced[other]!)
		}
		reduced[j] = column
		if (column.length) {
			const low = column[column.length - 1]!
			columnWithLow.set(low, j)
			paired.add(low).add(j)
			const born = simplices[low]!
			if (born.dim <= 1 && s.value > born.value) bars.push({ dim: born.dim as 0 | 1, birth: born.value, death: s.value })
		}
	})

	// Unpaired vertices are connected components that never die
	simplices.forEach((s, i) => {
		if (s.dim === 0 && !paired.has(i)) bars.push({ dim: 0, birth: 0, death: Infinity })
	})

	return bars.sort((a, b) => a.dim - b.dim || b.death - b.birth - (a.death - a.birth))
}
