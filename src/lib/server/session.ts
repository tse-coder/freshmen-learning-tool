/**
 * Stateless signed sessions (HMAC-SHA256).
 *
 * A token is `base64url(payload).base64url(signature)`. The payload carries the
 * subject, a role and an expiry, so no session table is needed.
 */
import crypto from 'crypto';
import type { Cookies } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { dev } from '$app/environment';

export const SESSION_COOKIE = 'session';
export const ADMIN_COOKIE = 'admin_session';

export type SessionRole = 'user' | 'admin';

export interface SessionPayload {
	sub: string; // user id (Telegram id) or 'admin-code' for the code-based admin login
	role: SessionRole;
	exp: number; // unix seconds
}

const USER_SESSION_TTL = 60 * 60 * 24 * 7; // 7 days
const ADMIN_SESSION_TTL = 60 * 60 * 8; // 8 hours

function getSigningKey(): Buffer {
	// Prefer a dedicated secret; fall back to one derived from the bot token so
	// existing deployments keep working without a new env var.
	const secret = env.SESSION_SECRET || env.TELEGRAM_BOT_TOKEN;
	if (!secret) {
		throw new Error('SESSION_SECRET (or TELEGRAM_BOT_TOKEN) must be set to sign sessions');
	}
	return crypto.createHmac('sha256', 'freshhub-session').update(secret).digest();
}

function sign(data: string): string {
	return crypto.createHmac('sha256', getSigningKey()).update(data).digest('base64url');
}

export function safeEqual(a: string, b: string): boolean {
	const ab = Buffer.from(a);
	const bb = Buffer.from(b);
	return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

export function createToken(sub: string, role: SessionRole, ttlSeconds: number): string {
	const payload: SessionPayload = { sub, role, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
	const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
	return `${body}.${sign(body)}`;
}

export function verifyToken(token: string | undefined | null): SessionPayload | null {
	if (!token) return null;
	const [body, sig] = token.split('.');
	if (!body || !sig || !safeEqual(sig, sign(body))) return null;
	try {
		const payload = JSON.parse(Buffer.from(body, 'base64url').toString()) as SessionPayload;
		if (typeof payload.exp !== 'number' || payload.exp < Date.now() / 1000) return null;
		if (typeof payload.sub !== 'string' || !payload.sub) return null;
		return payload;
	} catch {
		return null;
	}
}

// The mini app runs inside Telegram, which on web.telegram.org is a cross-site
// iframe, so the cookie must be SameSite=None (which requires Secure) in production.
function cookieOptions(maxAge: number) {
	return {
		path: '/',
		httpOnly: true,
		secure: !dev,
		sameSite: (dev ? 'lax' : 'none') as 'lax' | 'none',
		maxAge
	};
}

export function setUserSession(cookies: Cookies, userId: string): string {
	const token = createToken(userId, 'user', USER_SESSION_TTL);
	cookies.set(SESSION_COOKIE, token, cookieOptions(USER_SESSION_TTL));
	return token;
}

export function setAdminSession(cookies: Cookies): void {
	const token = createToken('admin-code', 'admin', ADMIN_SESSION_TTL);
	cookies.set(ADMIN_COOKIE, token, cookieOptions(ADMIN_SESSION_TTL));
}

export function clearSessions(cookies: Cookies): void {
	cookies.delete(SESSION_COOKIE, { path: '/' });
	cookies.delete(ADMIN_COOKIE, { path: '/' });
}

/** Telegram user ids allowed to use the admin dashboard (comma separated env var). */
export function getAdminTelegramIds(): Set<string> {
	const raw = env.ADMIN_TELEGRAM_IDS || '7141369745';
	return new Set(
		raw
			.split(',')
			.map((s) => s.trim())
			.filter(Boolean)
	);
}
