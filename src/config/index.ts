const githubUser = import.meta.env.VITE_GITHUB_USERNAME || 'username'
const linkedinUser = import.meta.env.VITE_LINKEDIN_USERNAME || 'username'

export const config = {
	name: 'Denis Chaput',
	email: import.meta.env.VITE_EMAIL || 'contact@example.com',
	github: {
		username: githubUser,
		url: `https://github.com/${githubUser}`,
	},
	linkedin: {
		username: linkedinUser,
		url: `https://www.linkedin.com/in/${linkedinUser}/`,
	},
	sourceUrl: 'https://github.com/DenisChpt/portfolio',
	apiUrl: import.meta.env.VITE_API_URL || '/api/contact',
	isProduction: import.meta.env.PROD,
	isDevelopment: import.meta.env.DEV,
}
