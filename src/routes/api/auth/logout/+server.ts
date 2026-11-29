import type { RequestHandler } from '@sveltejs/kit';
import { clearSessions } from '../../../../lib/server/session';

export const POST: RequestHandler = async ({ cookies }) => {
	clearSessions(cookies);
	return new Response(JSON.stringify({ ok: true }), {
		headers: { 'Content-Type': 'application/json' }
	});
};
