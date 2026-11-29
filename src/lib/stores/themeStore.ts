import { writable, derived, get } from 'svelte/store';
import { inTelegram, syncChromeColors, webApp } from '../telegram';

export type ThemePref = 'system' | 'light' | 'dark';
const KEY = 'fh:theme';

function loadPref(): ThemePref {
	if (typeof window === 'undefined') return 'system';
	try {
		const saved = localStorage.getItem(KEY) ?? localStorage.getItem('theme');
		if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
	} catch {
		/* storage blocked */
	}
	return 'system';
}

/** What the user picked: follow Telegram/OS ('system'), or force light/dark. */
export const themePref = writable<ThemePref>(loadPref());

export type StylePref = 'glass' | 'classic';
const STYLE_KEY = 'fh:style';

function loadStyle(): StylePref {
	if (typeof window === 'undefined') return 'glass';
	try {
		return localStorage.getItem(STYLE_KEY) === 'classic' ? 'classic' : 'glass';
	} catch {
		return 'glass';
	}
}

/** Visual style: translucent "glass" over a colourful background, or flat "classic". */
export const stylePref = writable<StylePref>(loadStyle());

function systemScheme(): 'light' | 'dark' {
	if (inTelegram()) return webApp()!.colorScheme;
	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const schemeTick = writable(0);

/** The theme actually in effect. */
export const theme = derived([themePref, schemeTick], ([pref]) => {
	if (typeof window === 'undefined') return 'light' as const;
	return pref === 'system' ? systemScheme() : pref;
});

function apply() {
	if (typeof window === 'undefined') return;
	const pref = get(themePref);
	const glass = get(stylePref) === 'glass';
	const el = document.documentElement;
	el.classList.toggle('dark', get(theme) === 'dark');
	el.classList.toggle('glass', glass);
	// Use Telegram's own colours only for the classic style when following the
	// system theme inside Telegram (glass needs its own colourful background)
	el.classList.toggle('tg-theme', pref === 'system' && inTelegram() && !glass);
	syncChromeColors();
}

if (typeof window !== 'undefined') {
	theme.subscribe(apply);
	themePref.subscribe((v) => {
		try {
			localStorage.setItem(KEY, v);
		} catch {
			/* ignore */
		}
		// pref can change without the resolved theme changing (system-dark -> dark),
		// but the tg-theme class still needs updating
		apply();
	});
	stylePref.subscribe((v) => {
		try {
			localStorage.setItem(STYLE_KEY, v);
		} catch {
			/* ignore */
		}
		apply();
	});
	const refresh = () => schemeTick.update((n) => n + 1);
	webApp()?.onEvent?.('themeChanged', refresh);
	window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', refresh);
}

export function setThemePref(value: ThemePref) {
	themePref.set(value);
}

/** Kept for the admin ThemeToggler: flips between forced light and dark. */
export function toggleTheme() {
	themePref.set(get(theme) === 'dark' ? 'light' : 'dark');
}

export function setTheme(value: 'light' | 'dark') {
	themePref.set(value);
}

export function setStylePref(value: StylePref) {
	stylePref.set(value);
}
