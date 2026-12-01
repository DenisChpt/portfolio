# Denis Chaput — Portfolio

Personal site of Denis Chaput, engineer in mathematics and computer science. It is designed like a printed
technical report: paper and ink colours, a serif for reading, a monospace for metadata, and one figure per
project computed from a real algorithm.

## What is on it

- **A live figure on the home page**: the 2D heat equation solved in the browser (explicit five-point
  scheme), drawn as isotherms with marching squares. The pointer heats the plate.
- **One page per project** (`/projects/<slug>`). A figure appears only where it explains something the
  text cannot: the heated plate (Fluxion), a persistence barcode from real Vietoris–Rips persistent
  homology (Synaplex), Riemannian gradient descent on the sphere (RiemannOpt), the service architecture
  (Wazuh AI Assistant). Only the mathematical projects show a key equation. Project lists stay text only.
- **Formulas typeset at build time** with KaTeX (a Vite plugin), so no maths library ships to the browser.
- **Six languages** (English, French, German, Spanish, Portuguese, Arabic in right-to-left layout), detected
  from the browser and remembered.
- **Light and dark themes** following the system, with a toggle; reduced-motion respected everywhere.
- **Accessible**: keyboard navigation, skip link, visible focus, WCAG AA contrast, form errors tied to
  their fields. Checked with axe-core (no violations).

## Stack

Vue 3 (Composition API, `<script setup>`) · TypeScript · Vite 8 · Tailwind CSS 4 · Vue Router 5 · Vue I18n 11 ·
KaTeX (build time) · self-hosted fonts via Fontsource (Newsreader, JetBrains Mono, Noto Naskh Arabic).

## Getting started

Requires Node.js 24.x (the version used on Vercel).

```bash
npm install
cp .env.example .env   # public contact details: VITE_EMAIL, VITE_GITHUB_USERNAME, VITE_LINKEDIN_USERNAME
npm run dev            # http://localhost:5173
npm run build          # type check (vue-tsc) + production build
npm run preview        # serve the build on http://localhost:4173
```

The contact form posts to the Vercel function `api/contact.js`, which forwards messages to a Discord webhook.
Set `DISCORD_WEBHOOK_URL` in the Vercel project settings (never in `.env`). The form is disabled in development.

## Editing content

| What | Where |
| --- | --- |
| Project metadata (slug, stack, status, links, home-page rank `featured`, optional `formula` and `figure`) | `src/content/projects.ts` |
| Project texts (title, summary, description, figure caption) | `src/i18n/locales/*.json` → `projects.items.<slug>` |
| Formulas (TeX) | `src/content/formulas.ts` (restart the dev server after editing) |
| Experience, education, languages | `src/content/career.ts` + `about.*` in the locale files |
| Figures | `src/components/figures/` (project pages only), the home simulation in `src/components/HeatField.vue`; computations in `src/lib/` |

## License

MIT License

Copyright (c) 2025 Denis Chaput

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.