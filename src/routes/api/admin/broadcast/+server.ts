// src/routes/api/admin/broadcast/+server.ts
import { json, type RequestHandler } from '@sveltejs/kit';
import { broadcastMessage } from '../../../../lib/server/telegram';
import { getSupabaseClient } from '../../../../config/supabase/client';
import { asyncHandler, ApiError } from '../../../../lib/server/errors';
import { rateLimit } from '../../../../lib/server/rateLimit';
import { requireAdmin } from '../../../../lib/server/admin';

const limiter = rateLimit({ windowMs: 60 * 1000, maxRequests: 5 }); // 5 requests per minute

export const POST: RequestHandler = asyncHandler(async ({ request, locals }) => {
    // 1. Verify the caller is an admin (from the signed session, never the body)
    requireAdmin({ locals });

    const limitCheck = limiter(request);
    if (!limitCheck.allowed) {
        throw new ApiError(429, 'Too many requests', 'RATE_LIMIT_EXCEEDED');
    }

    const body = await request.json().catch(() => ({}));
    const { message } = body;
    if (!message || typeof message !== 'string') {
        throw new ApiError(400, 'Message is required', 'INVALID_INPUT');
    }

    // 2. Fetch Users
    const supabase = getSupabaseClient();
    // We only want users with a numeric ID which usually corresponds to Telegram ID
    // We can also filter by users who haven't blocked (if we tracked that)
    const { data: users, error } = await supabase
        .from('users')
        .select('id');

    if (error) {
        throw new ApiError(500, 'Failed to fetch users', 'DATABASE_ERROR');
    }

    if (!users || users.length === 0) {
        return json({ ok: true, stats: { success: 0, failed: 0, total: 0 } });
    }

    const userIds = users.filter(u => /^\d+$/.test(u.id)).map(u => u.id);

    // 3. Broadcast
    const stats = await broadcastMessage(message, userIds);

    return json({
        ok: true,
        stats: {
            ...stats,
            total: userIds.length
        }
    });
});
