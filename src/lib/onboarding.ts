// First-run flag: the welcome screen is shown once per Telegram account.
//
// localStorage alone is not enough: Telegram's in-app browser can clear it
// between launches (notably iOS and Telegram Web), which made the welcome
// screen reappear. Telegram CloudStorage is tied to the user's account and
// survives that, so the flag is written to both.
import { inTelegram, webApp } from './telegram';

const LOCAL_KEY = 'fh:onboarded';
const CLOUD_KEY = 'fh_onboarded'; // CloudStorage keys: [A-Za-z0-9_-]

function cloud() {
	const tg = webApp();
	return inTelegram() && tg?.isVersionAtLeast?.('6.9') ? tg.CloudStorage : undefined;
}

function readLocal(): boolean {
	try {
		return localStorage.getItem(LOCAL_KEY) === '1';
	} catch {
		return false;
	}
}

function writeLocal() {
	try {
		localStorage.setItem(LOCAL_KEY, '1');
	} catch {
		/* ignore */
	}
}

export async function isOnboarded(): Promise<boolean> {
	if (readLocal()) return true;
	const cs = cloud();
	if (!cs) return false;
	const value = await new Promise<string | null>((resolve) => {
		// never block the app for long if CloudStorage is slow
		const timer = setTimeout(() => resolve(null), 1500);
		cs.getItem(CLOUD_KEY, (err, v) => {
			clearTimeout(timer);
			resolve(err ? null : (v ?? null));
		});
	});
	if (value === '1') {
		writeLocal();
		return true;
	}
	return false;
}

/** Called as soon as the welcome screen is shown: seeing it once is enough. */
export function markOnboarded() {
	writeLocal();
	try {
		cloud()?.setItem(CLOUD_KEY, '1');
	} catch {
		/* ignore */
	}
}
