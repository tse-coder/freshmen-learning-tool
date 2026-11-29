// Returns the signed-in user's Telegram profile photo.
// Telegram only includes photo_url in initData for attachment-menu launches,
// so we fetch it through the Bot API and proxy the bytes (the file URL
// contains the bot token and must never reach the client).
import type { RequestHandler } from '@sveltejs/kit';
import { env } from '$env/dynamic/private';
import { asyncHandler, ApiError } from '../../../../lib/server/errors';
import { requireUser } from '../../../../lib/server/admin';
import { rateLimit, withRateLimit } from '../../../../lib/server/rateLimit';

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, maxRequests: 30 });

const handler = asyncHandler(async ({ locals }) => {
	const userId = requireUser({ locals });
	const token = env.TELEGRAM_BOT_TOKEN;
	if (!token) throw new ApiError(500, 'Bot token not configured', 'CONFIGURATION_ERROR');
	const api = `https://api.telegram.org/bot${token}`;

	const photos = await fetch(`${api}/getUserProfilePhotos?user_id=${userId}&limit=1`).then((r) => r.json());
	const sizes: { file_id: string; width: number }[] | undefined = photos?.result?.photos?.[0];
	if (!photos?.ok || !sizes?.length) {
		// No photo, or the user's privacy settings hide it from bots
		return new Response(null, { status: 404, headers: { 'Cache-Control': 'private, max-age=3600' } });
	}

	// Smallest size that is still sharp on a 3x screen for a ~64px avatar
	const best = sizes.find((s) => s.width >= 160) ?? sizes[sizes.length - 1];
	const file = await fetch(`${api}/getFile?file_id=${encodeURIComponent(best.file_id)}`).then((r) => r.json());
	if (!file?.ok || !file.result?.file_path) throw new ApiError(502, 'Could not load photo', 'UPSTREAM_ERROR');

	const img = await fetch(`https://api.telegram.org/file/bot${token}/${file.result.file_path}`);
	if (!img.ok) throw new ApiError(502, 'Could not load photo', 'UPSTREAM_ERROR');

	// Telegram's file server answers with application/octet-stream; use the extension
	const ext = String(file.result.file_path).split('.').pop()?.toLowerCase();
	const type = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';

	return new Response(img.body, {
		headers: {
			'Content-Type': type,
			'Cache-Control': 'private, max-age=86400'
		}
	});
});

export const GET: RequestHandler = withRateLimit(limiter, handler);
