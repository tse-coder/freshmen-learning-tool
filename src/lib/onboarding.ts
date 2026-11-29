// First-run flag: the welcome screen is shown once per device.
const KEY = 'fh:onboarded';

export function isOnboarded(): boolean {
	try {
		return localStorage.getItem(KEY) === '1';
	} catch {
		return true; // storage blocked: don't trap the user on the welcome screen
	}
}

export function markOnboarded() {
	try {
		localStorage.setItem(KEY, '1');
	} catch {
		/* ignore */
	}
}
