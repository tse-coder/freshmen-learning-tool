// src/routes/api/users/+server.ts
// Full user list. Contains personal data, so it is admin-only.
import type { RequestHandler } from '@sveltejs/kit';
import { getAllUsers } from '../../../api/controllers/users';
import { asyncHandler } from '../../../lib/server/errors';
import { requireAdmin } from '../../../lib/server/admin';
import { rateLimit, RATE_LIMITS, withRateLimit } from '../../../lib/server/rateLimit';

const generalLimiter = rateLimit(RATE_LIMITS.GENERAL);

const handler = asyncHandler(async ({ locals }) => {
	requireAdmin({ locals });
	const { data, error } = await getAllUsers();
	if (error) throw error;
	return new Response(JSON.stringify({ ok: true, data }), {
		headers: { 'Content-Type': 'application/json' }
	});
});

export const GET: RequestHandler = withRateLimit(generalLimiter, handler);
