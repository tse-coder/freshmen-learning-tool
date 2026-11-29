import type { RequestHandler } from '@sveltejs/kit';
import { z } from 'zod';
import { verifyTelegramInitData } from './verifyTelegram';
import { getSupabaseClient } from '../../config/supabase/client';
import { asyncHandler, ApiError } from './errors';
import { validateBody, telegramInitDataSchema } from './validation';
import { rateLimit, RATE_LIMITS, withRateLimit } from './rateLimit';
import { logUserActivity } from './activityLogger';
import { setUserSession, getAdminTelegramIds } from './session';

const bodySchema = z.object({ initData: telegramInitDataSchema });
const authLimiter = rateLimit(RATE_LIMITS.AUTH);

/**
 * Verify Telegram init data, upsert the user, bump their visit counter and
 * issue a signed session. Shared by /api/auth/login and /api/auth/signup.
 */
export function telegramAuthHandler(source: '/login' | '/signup'): RequestHandler {
	const handler = asyncHandler(async ({ request, cookies }) => {
		const { initData } = await validateBody(bodySchema, request);

		const tgUser = verifyTelegramInitData(initData);
		if (!tgUser) {
			throw new ApiError(403, 'Invalid Telegram data', 'UNAUTHORIZED');
		}

		const supabase = getSupabaseClient();
		const id = tgUser.id.toString();

		// Telegram never sends a visit count, so read the stored one and increment it.
		const { data: existing } = await supabase
			.from('users')
			.select('visits')
			.eq('id', id)
			.maybeSingle();

		const { data, error } = await supabase
			.from('users')
			.upsert({
				id,
				first_name: tgUser.first_name,
				last_name: tgUser.last_name,
				username: tgUser.username,
				language_code: tgUser.language_code,
				photo_url: tgUser.photo_url,
				last_seen: new Date().toISOString(),
				data: tgUser,
				visits: (Number(existing?.visits) || 0) + 1
			})
			.select()
			.single();

		if (error) {
			throw new ApiError(500, 'Database error', 'DATABASE_ERROR');
		}

		const token = setUserSession(cookies, id);

		logUserActivity(id, source, request.headers.get('user-agent') || undefined).catch((err) =>
			console.error(`[Auth ${source}] Failed to log activity:`, err)
		);

		return new Response(
			JSON.stringify({
				ok: true,
				user: { ...data, is_admin: getAdminTelegramIds().has(id) },
				token
			}),
			{ headers: { 'Content-Type': 'application/json' } }
		);
	});

	return withRateLimit(authLimiter, handler);
}
