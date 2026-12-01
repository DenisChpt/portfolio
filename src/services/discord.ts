import { config } from '@/config'
import { createLogger } from '@/services/logger'

export interface ContactMessage {
	name: string
	email: string
	message: string
	/** Honeypot: hidden from people, filled in by bots */
	website?: string
}

export type ContactField = 'name' | 'email' | 'message'
export type ContactErrorCode =
	| 'CONTACT_DISABLED_DEV'
	| 'SERVICE_UNAVAILABLE'
	| 'SEND_FAILED'
	| 'UNKNOWN_ERROR'

export class ContactError extends Error {
	constructor(public code: ContactErrorCode) {
		super(code)
	}
}

const logger = createLogger('ContactService')

export async function sendContactMessage(data: ContactMessage): Promise<void> {
	if (config.isDevelopment) {
		logger.info('Contact form is disabled in development mode')
		throw new ContactError('CONTACT_DISABLED_DEV')
	}

	let response: Response
	try {
		response = await fetch(config.apiUrl, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(data),
		})
	} catch (error) {
		logger.error('Contact service unreachable', error)
		throw new ContactError('SERVICE_UNAVAILABLE')
	}

	if (!response.ok) {
		logger.error('Contact service answered', response.status)
		if (response.status >= 500) throw new ContactError('SEND_FAILED')
		// No function behind the URL (e.g. a static preview): same advice as a network failure
		if (response.status === 404) throw new ContactError('SERVICE_UNAVAILABLE')
		throw new ContactError('UNKNOWN_ERROR')
	}
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Returns the invalid fields, in form order */
export function validateContact(data: ContactMessage): ContactField[] {
	const invalid: ContactField[] = []
	if (data.name.trim().length < 2) invalid.push('name')
	if (!EMAIL.test(data.email.trim())) invalid.push('email')
	if (data.message.trim().length < 5) invalid.push('message')
	return invalid
}
