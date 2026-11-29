import type { Handle } from '@sveltejs/kit';
import { ADMIN_COOKIE, SESSION_COOKIE, getAdminTelegramIds, verifyToken } from './lib/server/session';

/**
 * Resolve the caller's identity once per request.
 *
 * The user session comes from the httpOnly cookie, or from an
 * `Authorization: Bearer` header for clients where third-party cookies are
 * blocked (e.g. Telegram Web inside Safari).
 */
export const handle: Handle = async ({ event, resolve }) => {
	const bearer = event.request.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
	const userSession = verifyToken(event.cookies.get(SESSION_COOKIE) ?? bearer);
	const adminSession = verifyToken(event.cookies.get(ADMIN_COOKIE));

	event.locals.user = userSession?.role === 'user' ? { id: userSession.sub } : null;
	event.locals.isAdmin =
		adminSession?.role === 'admin' ||
		(event.locals.user !== null && getAdminTelegramIds().has(event.locals.user.id));

	return resolve(event);
};
