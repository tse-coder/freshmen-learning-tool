/**
 * The current user's profile photo as a URL usable in <img>.
 * Order: Telegram's photo_url (attachment-menu launches) -> cached copy ->
 * /api/me/photo (fetched with the session, cached as a data URL).
 */
import { writable, get } from 'svelte/store';
import { authHeaders, authUser } from './auth';
import { webApp } from '../telegram';

const CACHE_KEY = 'fh:avatar';
export const avatarUrl = writable<string | null>(null);

function readCache(userId: string): string | null {
	try {
		const c = JSON.parse(localStorage.getItem(CACHE_KEY) ?? 'null');
		return c && c.userId === userId && Date.now() - c.at < 7 * 864e5 ? c.url : null;
	} catch {
		return null;
	}
}

function writeCache(userId: string, url: string) {
	try {
		localStorage.setItem(CACHE_KEY, JSON.stringify({ userId, url, at: Date.now() }));
	} catch {
		/* quota or blocked storage */
	}
}

const toDataUrl = (blob: Blob) =>
	new Promise<string>((resolve, reject) => {
		const r = new FileReader();
		r.onload = () => resolve(String(r.result));
		r.onerror = reject;
		r.readAsDataURL(blob);
	});

let loading = false;

/** Call once the user is signed in (session cookie/token available). */
export async function loadAvatar() {
	const tgUser = webApp()?.initDataUnsafe?.user;
	const userId = String(get(authUser)?.id ?? tgUser?.id ?? '');
	if (!userId) return;

	const direct = tgUser?.photo_url || get(authUser)?.photo_url;
	if (direct) return avatarUrl.set(direct);

	const cached = readCache(userId);
	if (cached) avatarUrl.set(cached);
	if (loading || cached) return;

	loading = true;
	try {
		const res = await fetch('/api/me/photo', { credentials: 'include', headers: authHeaders() });
		if (!res.ok) return;
		const url = await toDataUrl(await res.blob());
		avatarUrl.set(url);
		writeCache(userId, url);
	} catch {
		/* keep the fallback icon */
	} finally {
		loading = false;
	}
}

// Show a cached photo immediately on startup, before login finishes
if (typeof window !== 'undefined') {
	const id = webApp()?.initDataUnsafe?.user?.id;
	if (id) {
		const cached = readCache(String(id));
		if (cached) avatarUrl.set(cached);
	}
}
