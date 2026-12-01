<script setup lang="ts">
import { nextTick, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { usePageTitle } from '@/composables/usePageTitle'
import { config } from '@/config'
import {
	ContactError,
	sendContactMessage,
	validateContact,
	type ContactErrorCode,
	type ContactField,
} from '@/services/discord'
import CopyButton from '@/components/CopyButton.vue'
import Arrow from '@/components/Arrow.vue'

const { t } = useI18n()
usePageTitle(() => t('contact.title'))

const form = reactive({ name: '', email: '', message: '', website: '' })
const invalid = ref<ContactField[]>([])
const state = ref<'idle' | 'sending' | 'sent'>('idle')
const failure = ref<ContactErrorCode | null>(null)
const formEl = ref<HTMLFormElement>()
const successEl = ref<HTMLElement>()

const FIELD_ERRORS: Record<ContactField, string> = {
	name: 'contact.errors.invalidName',
	email: 'contact.errors.invalidEmail',
	message: 'contact.errors.invalidMessage',
}
const FAILURES: Record<ContactErrorCode, string> = {
	CONTACT_DISABLED_DEV: 'contact.errors.contactDisabledDev',
	SERVICE_UNAVAILABLE: 'contact.errors.serviceUnavailable',
	SEND_FAILED: 'contact.errors.sendFailed',
	UNKNOWN_ERROR: 'contact.errors.unknownError',
}

const isInvalid = (field: ContactField) => invalid.value.includes(field)

// Once a field has been flagged, re-check it as the visitor corrects it
const recheck = (field: ContactField) => {
	if (isInvalid(field) && !validateContact(form).includes(field)) {
		invalid.value = invalid.value.filter((f) => f !== field)
	}
}

async function submit() {
	failure.value = null
	invalid.value = validateContact(form)
	if (invalid.value.length) {
		formEl.value?.querySelector<HTMLElement>(`#contact-${invalid.value[0]}`)?.focus()
		return
	}
	state.value = 'sending'
	try {
		await sendContactMessage({ ...form })
		state.value = 'sent'
		Object.assign(form, { name: '', email: '', message: '', website: '' })
		await nextTick()
		successEl.value?.focus()
	} catch (error) {
		state.value = 'idle'
		failure.value = error instanceof ContactError ? error.code : 'UNKNOWN_ERROR'
	}
}

function reset() {
	state.value = 'idle'
	nextTick(() => formEl.value?.querySelector<HTMLElement>('#contact-name')?.focus())
}
</script>

<template>
	<div class="frame pt-14 sm:pt-20">
		<header class="max-w-[44rem]">
			<h1 class="text-[clamp(3rem,7vw,5.5rem)] leading-[0.95] tracking-[-0.03em]">{{ t('contact.title') }}</h1>
			<p class="mt-6 text-[1.375rem] leading-[1.45] text-soft">{{ t('contact.lede') }}</p>
		</header>

		<div class="mt-16 grid gap-16 border-t border-ink pt-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-20">
			<!-- Direct channels -->
			<dl class="space-y-7">
				<div>
					<dt class="meta">{{ t('contact.email') }}</dt>
					<dd class="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
						<a :href="`mailto:${config.email}`" class="link text-[clamp(1.375rem,2.6vw,1.75rem)] break-all" dir="ltr">{{ config.email }}</a>
						<CopyButton :text="config.email" />
					</dd>
				</div>
				<div>
					<dt class="meta">GitHub</dt>
					<dd class="mt-1">
						<a :href="config.github.url" class="link inline-flex items-center gap-1.5 text-[1.25rem]" dir="ltr">
							github.com/{{ config.github.username }} <Arrow dir="out" />
						</a>
					</dd>
				</div>
				<div>
					<dt class="meta">LinkedIn</dt>
					<dd class="mt-1">
						<a :href="config.linkedin.url" class="link inline-flex items-center gap-1.5 text-[1.25rem]" dir="ltr">
							linkedin.com/in/{{ config.linkedin.username }} <Arrow dir="out" />
						</a>
					</dd>
				</div>
				<div>
					<dt class="meta">{{ t('contact.location') }}</dt>
					<dd class="mt-1 text-[1.25rem]">{{ t('contact.locationValue') }}</dd>
				</div>
			</dl>

			<!-- Form -->
			<section aria-labelledby="form-title">
				<h2 id="form-title" class="text-[1.75rem] leading-tight">{{ t('contact.formTitle') }}</h2>

				<div v-if="state === 'sent'" ref="successEl" tabindex="-1" role="status" class="mt-6 border-s-2 border-accent ps-5 focus:outline-none">
					<p class="text-[1.375rem]">{{ t('contact.successTitle') }}</p>
					<p class="mt-1 text-soft">{{ t('contact.successText') }}</p>
					<button type="button" class="link mt-4 h-11 text-[1rem]" @click="reset">{{ t('contact.another') }}</button>
				</div>

				<form v-else ref="formEl" class="mt-6 space-y-6" novalidate @submit.prevent="submit">
					<div>
						<label for="contact-name" class="block text-[1rem]">{{ t('contact.name') }}</label>
						<input
							id="contact-name"
							v-model="form.name"
							type="text"
							name="name"
							autocomplete="name"
							class="field mt-1.5"
							:aria-invalid="isInvalid('name')"
							:aria-describedby="isInvalid('name') ? 'contact-name-error' : undefined"
							@input="recheck('name')"
						/>
						<p v-if="isInvalid('name')" id="contact-name-error" class="mt-1.5 text-[0.9375rem] text-accent">{{ t(FIELD_ERRORS.name) }}</p>
					</div>

					<div>
						<label for="contact-email" class="block text-[1rem]">{{ t('contact.emailField') }}</label>
						<input
							id="contact-email"
							v-model="form.email"
							type="email"
							name="email"
							autocomplete="email"
							inputmode="email"
							spellcheck="false"
							dir="ltr"
							class="field mt-1.5"
							:aria-invalid="isInvalid('email')"
							:aria-describedby="isInvalid('email') ? 'contact-email-error' : undefined"
							@input="recheck('email')"
						/>
						<p v-if="isInvalid('email')" id="contact-email-error" class="mt-1.5 text-[0.9375rem] text-accent">{{ t(FIELD_ERRORS.email) }}</p>
					</div>

					<div>
						<label for="contact-message" class="block text-[1rem]">{{ t('contact.message') }}</label>
						<textarea
							id="contact-message"
							v-model="form.message"
							name="message"
							rows="7"
							maxlength="2000"
							class="field mt-1.5 resize-y"
							:aria-invalid="isInvalid('message')"
							:aria-describedby="isInvalid('message') ? 'contact-message-error' : undefined"
							@input="recheck('message')"
						/>
						<p v-if="isInvalid('message')" id="contact-message-error" class="mt-1.5 text-[0.9375rem] text-accent">{{ t(FIELD_ERRORS.message) }}</p>
					</div>

					<!-- Honeypot: off-screen and skipped by keyboard and assistive tech -->
					<div class="absolute -start-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
						<label for="contact-website">{{ t('contact.honeypot') }}</label>
						<input id="contact-website" v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off" />
					</div>

					<p v-if="failure" role="alert" class="border-s-2 border-accent ps-4 text-soft">{{ t(FAILURES[failure]) }}</p>

					<button type="submit" class="btn btn-primary" :disabled="state === 'sending'">
						{{ state === 'sending' ? t('contact.sending') : t('contact.send') }}
						<Arrow v-if="state !== 'sending'" />
					</button>
				</form>
			</section>
		</div>
	</div>
</template>
