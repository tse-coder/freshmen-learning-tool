/**
 * Per-device study progress kept in localStorage: recently opened items,
 * exam attempts and in-progress exam sessions (for resume).
 *
 * This is a stop-gap until attempts are stored server-side; everything
 * here is best-effort and the UI must work when storage is unavailable.
 */
import { writable, type Writable } from 'svelte/store';

function read<T>(key: string, fallback: T): T {
	if (typeof window === 'undefined') return fallback;
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

function write(key: string, value: unknown) {
	if (typeof window === 'undefined') return;
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		/* quota or blocked storage: ignore */
	}
}

function persisted<T>(key: string, fallback: T): Writable<T> {
	const store = writable<T>(read(key, fallback));
	store.subscribe((v) => write(key, v));
	return store;
}

// ---------------------------------------------------------------------
// Recently viewed
// ---------------------------------------------------------------------
export type RecentKind = 'course' | 'module' | 'shortNote' | 'video' | 'exam';

export interface RecentItem {
	key: string; // unique per item, e.g. "video:<id>"
	kind: RecentKind;
	title: string;
	subtitle?: string;
	courseId?: string;
	href?: string; // in-app link
	url?: string; // external link (PDFs)
	at: number;
}

export const recents = persisted<RecentItem[]>('fh:recents', []);

export function addRecent(item: Omit<RecentItem, 'at'>) {
	recents.update((list) =>
		[{ ...item, at: Date.now() }, ...list.filter((r) => r.key !== item.key)].slice(0, 15)
	);
}

// ---------------------------------------------------------------------
// Exam attempts
// ---------------------------------------------------------------------
export interface ExamAttempt {
	examId: string;
	courseId: string;
	examTitle: string;
	correct: number;
	wrong: number;
	skipped: number;
	total: number;
	score: number; // 0-100
	durationSec: number;
	at: number;
}

export const attempts = persisted<ExamAttempt[]>('fh:attempts', []);

export function addAttempt(a: Omit<ExamAttempt, 'at'>) {
	attempts.update((list) => [{ ...a, at: Date.now() }, ...list].slice(0, 300));
}

export function bestScores(list: ExamAttempt[]): Record<string, number> {
	const best: Record<string, number> = {};
	for (const a of list) best[a.examId] = Math.max(best[a.examId] ?? 0, a.score);
	return best;
}

export function summarize(list: ExamAttempt[]) {
	const taken = list.length;
	const average = taken ? Math.round(list.reduce((s, a) => s + a.score, 0) / taken) : 0;
	const best = taken ? Math.max(...list.map((a) => a.score)) : 0;
	return { taken, average, best };
}

/** Number of distinct days with any study activity. */
export function activeDays(items: { at: number }[]): number {
	return new Set(items.map((i) => new Date(i.at).toDateString())).size;
}

// ---------------------------------------------------------------------
// In-progress exam sessions (resume after Telegram closes)
// ---------------------------------------------------------------------
export interface ExamSession {
	examId: string;
	answers: Record<string, string>;
	flagged: string[];
	index: number;
	startedAt: number;
	endsAt: number;
}

const sessionKey = (examId: string) => `fh:exam:${examId}`;

export function loadSession(examId: string): ExamSession | null {
	const s = read<ExamSession | null>(sessionKey(examId), null);
	return s && s.examId === examId ? s : null;
}

export function saveSession(s: ExamSession) {
	write(sessionKey(s.examId), s);
}

export function clearSession(examId: string) {
	if (typeof window === 'undefined') return;
	try {
		localStorage.removeItem(sessionKey(examId));
	} catch {
		/* ignore */
	}
}

export function clearAllProgress() {
	recents.set([]);
	attempts.set([]);
	if (typeof window === 'undefined') return;
	try {
		Object.keys(localStorage)
			.filter((k) => k.startsWith('fh:exam:'))
			.forEach((k) => localStorage.removeItem(k));
	} catch {
		/* ignore */
	}
}

// ---------------------------------------------------------------------
// Answer checking (shared by the question view, grid and results)
// ---------------------------------------------------------------------
export function normalizeAnswer(s: string | undefined | null): string {
	return String(s ?? '')
		.toLowerCase()
		.replace(/\s+/g, ' ')
		// strip surrounding punctuation only, so "3.5" never becomes "35"
		.replace(/^[\s.,;:!?'"`]+|[\s.,;:!?'"`]+$/g, '');
}

export interface ExamResult {
	correct: number;
	wrong: number;
	skipped: number;
	total: number;
	score: number; // 0-100
	durationSec: number;
}

export function gradeExam(
	questions: { id: string; answer: string }[],
	answers: Record<string, string>,
	durationSec: number
): ExamResult {
	let correct = 0;
	let wrong = 0;
	for (const q of questions) {
		const a = answers[q.id];
		if (!a) continue;
		if (isCorrect(a, q.answer)) correct++;
		else wrong++;
	}
	const total = questions.length;
	return {
		correct,
		wrong,
		skipped: total - correct - wrong,
		total,
		score: total ? Math.round((correct / total) * 100) : 0,
		durationSec
	};
}

export function isCorrect(given: string | undefined, expected: string | undefined): boolean {
	if (!given || !expected) return false;
	return normalizeAnswer(given) === normalizeAnswer(expected);
}
