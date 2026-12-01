/**
 * Marching squares: the isoline `field = level` of a scalar field sampled on an nx × ny grid
 * (row-major), emitted as segments in grid units. Saddle cells are resolved with the cell centre.
 */
export type Emit = (x1: number, y1: number, x2: number, y2: number) => void

export function contour(field: ArrayLike<number>, nx: number, ny: number, level: number, emit: Emit) {
	for (let j = 0; j < ny - 1; j++) {
		for (let i = 0; i < nx - 1; i++) {
			const k = j * nx + i
			const a = field[k]!
			const b = field[k + 1]!
			const c = field[k + 1 + nx]!
			const d = field[k + nx]!
			const index = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0)
			if (index === 0 || index === 15) continue

			const top = () => [i + (level - a) / (b - a), j] as const
			const right = () => [i + 1, j + (level - b) / (c - b)] as const
			const bottom = () => [i + (level - d) / (c - d), j + 1] as const
			const left = () => [i, j + (level - a) / (d - a)] as const
			const seg = (p: readonly [number, number], q: readonly [number, number]) => emit(p[0], p[1], q[0], q[1])
			const centreAbove = (a + b + c + d) / 4 > level

			switch (index) {
				case 1: case 14: seg(left(), bottom()); break
				case 2: case 13: seg(bottom(), right()); break
				case 3: case 12: seg(left(), right()); break
				case 4: case 11: seg(top(), right()); break
				case 6: case 9: seg(top(), bottom()); break
				case 7: case 8: seg(left(), top()); break
				case 5:
					if (centreAbove) { seg(left(), top()); seg(bottom(), right()) }
					else { seg(top(), right()); seg(left(), bottom()) }
					break
				case 10:
					if (centreAbove) { seg(top(), right()); seg(left(), bottom()) }
					else { seg(left(), top()); seg(bottom(), right()) }
					break
			}
		}
	}
}
