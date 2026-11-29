import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals, url }) => {
	// Allow login page without an admin session
	if (url.pathname.startsWith('/admin/login')) {
		return {};
	}
	// Admin = Telegram id listed in ADMIN_TELEGRAM_IDS, or a valid admin-code session
	if (!locals.isAdmin) {
		throw redirect(302, `/admin/login?next=${encodeURIComponent(url.pathname)}`);
	}
	return {};
};
