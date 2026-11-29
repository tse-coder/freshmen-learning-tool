/**
 * Visual identity per subject: icon, hue and (optional) Lottie animation.
 */
import {
	Atom,
	BookOpen,
	Brain,
	Briefcase,
	Calculator,
	Cpu,
	Dna,
	Dumbbell,
	Earth,
	FlaskConical,
	Globe,
	HeartHandshake,
	Landmark,
	Languages,
	Puzzle,
	ScrollText,
	TrendingUp,
	Users
} from 'lucide-svelte';

type Meta = { icon: typeof BookOpen; hue: number; lottie?: string };

const META: Record<string, Meta> = {
	antropology: { icon: Users, hue: 25, lottie: 'Antropology' },
	anthropology: { icon: Users, hue: 25, lottie: 'Antropology' },
	maths: { icon: Calculator, hue: 220, lottie: 'Maths' },
	biology: { icon: Dna, hue: 140, lottie: 'Biology' },
	chemistry: { icon: FlaskConical, hue: 280, lottie: 'Chemistry' },
	civics: { icon: Landmark, hue: 0, lottie: 'Civics' },
	economics: { icon: TrendingUp, hue: 160, lottie: 'Economics' },
	'emerging tech': { icon: Cpu, hue: 250, lottie: 'Emerging' },
	english: { icon: Languages, hue: 200, lottie: 'English' },
	entrepreneurship: { icon: Briefcase, hue: 35, lottie: 'Entrepreneurship' },
	geography: { icon: Globe, hue: 175, lottie: 'Geography' },
	'global trends': { icon: Earth, hue: 190, lottie: 'Global' },
	history: { icon: ScrollText, hue: 30, lottie: 'History' },
	inclusiveness: { icon: HeartHandshake, hue: 330, lottie: 'Inclusiveness' },
	logic: { icon: Puzzle, hue: 265, lottie: 'Logic' },
	'physical fitness': { icon: Dumbbell, hue: 10, lottie: 'PhysicalFitness' },
	physics: { icon: Atom, hue: 230, lottie: 'Physics' },
	psychology: { icon: Brain, hue: 310, lottie: 'Psychology' }
};

function hashHue(s: string): number {
	let h = 0;
	for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 360;
	return h;
}

export function courseMeta(name: string | undefined | null): Meta {
	const n = String(name ?? '').toLowerCase();
	if (META[n]) return META[n];
	if (n.includes('math')) return META.maths;
	const key = Object.keys(META).find((k) => n.includes(k));
	return key ? META[key] : { icon: BookOpen, hue: hashHue(n) };
}

export function courseLottie(name: string | undefined | null): string | null {
	const m = courseMeta(name);
	return m.lottie ? `/lottie/${m.lottie}.json` : null;
}

export function examTypeLabel(type: string | undefined): string {
	const t = String(type ?? '').toLowerCase();
	if (t.startsWith('mid')) return 'Midterm';
	if (t.startsWith('final')) return 'Final';
	return 'Exam';
}
