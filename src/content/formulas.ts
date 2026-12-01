/**
 * TeX source of every formula on the site. They are rendered once, at build time, by the
 * `prerender-formulas` plugin in vite.config.ts and imported through `virtual:formulas`.
 * This file is also loaded by the Vite config, so it must stay free of browser or Vue imports.
 */
export const FORMULAS = {
	heat: String.raw`\partial_t u = \alpha\,\Delta u`,
	fluxion: String.raw`\partial_t u = \nabla\!\cdot(\kappa\,\nabla u) + f`,
	synaplex: String.raw`\beta_k^{\varepsilon,\varepsilon'} = \operatorname{rank}\big(H_k(\mathrm{VR}_\varepsilon X) \to H_k(\mathrm{VR}_{\varepsilon'} X)\big)`,
	riemannopt: String.raw`x_{k+1} = R_{x_k}\big(-\alpha_k \operatorname{grad} f(x_k)\big)`,
} as const

export type FormulaKey = keyof typeof FORMULAS
