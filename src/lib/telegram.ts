/**
 * Thin, safe wrappers around the Telegram Mini App SDK.
 * Every helper is a no-op outside Telegram (or during SSR).
 */

export function webApp() {
	return typeof window !== 'undefined' ? window.Telegram?.WebApp : undefined;
}

/** True only when actually running inside a Telegram client (the SDK also loads in normal browsers). */
export function inTelegram(): boolean {
	const tg = webApp();
	return !!tg && !!tg.platform && tg.platform !== 'unknown';
}

function supports(version: string): boolean {
	const tg = webApp();
	return inTelegram() && !!tg?.isVersionAtLeast?.(version);
}

export const haptic = {
	select() {
		if (supports('6.1')) webApp()?.HapticFeedback?.selectionChanged();
	},
	tap(style: 'light' | 'medium' | 'heavy' = 'light') {
		if (supports('6.1')) webApp()?.HapticFeedback?.impactOccurred(style);
	},
	success() {
		if (supports('6.1')) webApp()?.HapticFeedback?.notificationOccurred('success');
	},
	error() {
		if (supports('6.1')) webApp()?.HapticFeedback?.notificationOccurred('error');
	},
	warning() {
		if (supports('6.1')) webApp()?.HapticFeedback?.notificationOccurred('warning');
	}
};

/** Open an external URL (PDF, website) in Telegram's in-app browser, or a new tab. */
export function openExternal(url: string) {
	const tg = webApp();
	if (inTelegram() && tg?.openLink) tg.openLink(url);
	else window.open(url, '_blank', 'noopener,noreferrer');
}

/** Open a t.me link natively inside Telegram. */
export function openTelegramLink(url: string) {
	const tg = webApp();
	if (inTelegram() && tg?.openTelegramLink) tg.openTelegramLink(url);
	else window.open(url, '_blank', 'noopener,noreferrer');
}

export function setClosingConfirmation(enabled: boolean) {
	if (!supports('6.2')) return;
	const tg = webApp();
	if (enabled) tg?.enableClosingConfirmation();
	else tg?.disableClosingConfirmation();
}

/** Match Telegram's header/background bars to our page background colour. */
export function syncChromeColors() {
	if (!supports('6.1')) return;
	const tg = webApp()!;
	const bg = getComputedStyle(document.documentElement).getPropertyValue('--app-bg').trim();
	const hex = toHex(bg);
	if (!hex) return;
	try {
		tg.setHeaderColor(hex);
		tg.setBackgroundColor(hex);
		if (supports('7.10')) tg.setBottomBarColor?.(hex);
	} catch {
		/* older clients reject some colours; ignore */
	}
}

/** Temporarily colour Telegram's header bar (e.g. to match a page hero). */
export function setHeaderColor(hex: string) {
	if (!supports('6.1')) return;
	try {
		webApp()!.setHeaderColor(hex);
	} catch {
		/* ignore */
	}
}

/** Colour Telegram's background and bottom bar (full-screen heroes). */
export function setBottomColor(hex: string) {
	if (!supports('6.1')) return;
	try {
		webApp()!.setBackgroundColor(hex);
		if (supports('7.10')) webApp()!.setBottomBarColor?.(hex);
	} catch {
		/* ignore */
	}
}

function toHex(color: string): string | null {
	if (/^#[0-9a-f]{6}$/i.test(color)) return color;
	if (!document.body) return null;
	const probe = document.createElement('span');
	probe.style.color = color;
	document.body.appendChild(probe);
	const rgb = getComputedStyle(probe).color;
	probe.remove();
	const m = rgb.match(/\d+/g);
	if (!m || m.length < 3) return null;
	return '#' + m.slice(0, 3).map((n) => Number(n).toString(16).padStart(2, '0')).join('');
}

// ---------------------------------------------------------------------
// Back button: pages can intercept it (e.g. the exam asks before leaving)
// ---------------------------------------------------------------------
let backInterceptor: (() => void) | null = null;

/** Register a handler that replaces the default "go back" behaviour. Returns an unregister fn. */
export function interceptBack(handler: () => void): () => void {
	backInterceptor = handler;
	return () => {
		if (backInterceptor === handler) backInterceptor = null;
	};
}

export function getBackInterceptor() {
	return backInterceptor;
}
