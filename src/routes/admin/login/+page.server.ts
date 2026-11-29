import { fail, redirect } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import type { Actions, PageServerLoad } from './$types';
import { safeEqual, setAdminSession } from '../../../lib/server/session';

/** Only allow redirects back into the admin area (prevents open redirects). */
function safeNext(next: string | null): string {
	if (next && next.startsWith('/admin') && !next.startsWith('//')) return next;
	return '/admin';
}

export const load: PageServerLoad = async ({ locals, url }) => {
	if (locals.isAdmin) throw redirect(302, safeNext(url.searchParams.get('next')));
	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies, url }) => {
		const form = await request.formData();
		const code = String(form.get('code') || '');
		const next = safeNext(String(form.get('next') || url.searchParams.get('next') || ''));
		const adminSecret = env.ADMIN_SECRET;
		if (!code) return fail(400, { message: 'Code is required' });
		if (!adminSecret) return fail(500, { message: 'admin secret not configured' });
		if (!safeEqual(code, adminSecret)) return fail(401, { message: 'Invalid code' });
		// Store a signed, expiring token, never the secret itself
		setAdminSession(cookies);
		throw redirect(302, next);
	}
};
