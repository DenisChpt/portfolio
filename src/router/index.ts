import { createRouter, createWebHistory } from 'vue-router'
import { PROJECTS } from '@/content/projects'
import HomeView from '@/views/HomeView.vue'

// Scrolling to the top waits until the old page has faded out, otherwise it visibly jumps
let pendingScroll: (() => void) | null = null

/** Called by the page transition once the previous page has left */
export function flushPendingScroll() {
	pendingScroll?.()
	pendingScroll = null
}

const router = createRouter({
	history: createWebHistory(),
	routes: [
		{ path: '/', name: 'home', component: HomeView },
		{
			path: '/projects',
			name: 'projects',
			component: () => import('@/views/ProjectsView.vue'),
			// Old links opened a modal with ?project=<id>; they now lead to the project's page
			beforeEnter: (to) => {
				const id = Number(to.query.project)
				const project = PROJECTS.find((p) => p.id === id)
				if (project) return { name: 'project', params: { slug: project.slug } }
			},
		},
		{
			path: '/projects/:slug',
			name: 'project',
			component: () => import('@/views/ProjectView.vue'),
			props: true,
		},
		{ path: '/about', name: 'about', component: () => import('@/views/AboutView.vue') },
		{ path: '/contact', name: 'contact', component: () => import('@/views/ContactView.vue') },
		{ path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('@/views/NotFoundView.vue') },
	],
	scrollBehavior(to, from, savedPosition) {
		if (savedPosition) return savedPosition
		// Only the query changed (filters): keep the scroll position
		if (to.path === from.path) return false
		// 'instant' bypasses the global smooth scrolling so the new page starts at the top
		return new Promise((resolve) => {
			const scrollTop = () => resolve({ top: 0, behavior: 'instant' })
			pendingScroll = scrollTop
			// Fallback in case no leave transition runs
			setTimeout(scrollTop, 400)
		})
	},
})

// Move focus to the new page for keyboard and screen reader users (not on the first load)
router.afterEach((to, from) => {
	if (from.matched.length && to.path !== from.path) {
		setTimeout(() => document.getElementById('main')?.focus({ preventScroll: true }), 450)
	}
})

export default router
