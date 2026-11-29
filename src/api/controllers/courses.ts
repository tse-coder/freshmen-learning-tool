import { getSupabaseClient } from '../../config/supabase/client.js';

/**
 * Courses with material counts, computed server-side in a few queries
 * (previously the client made 3 extra requests per course).
 */
export const getCourses = async () => {
	const supabase = getSupabaseClient();
	const [courses, resources, videos, exams] = await Promise.all([
		supabase.from('courses').select('id, name').order('name'),
		supabase.from('resources').select('course_id, type'),
		supabase.from('videos').select('course_id'),
		supabase.from('exams').select('course_id')
	]);
	if (courses.error) throw courses.error;

	const tally = (rows: { course_id: string }[] | null, keep: (r: any) => boolean = () => true) => {
		const out: Record<string, number> = {};
		for (const r of rows ?? []) if (keep(r)) out[r.course_id] = (out[r.course_id] ?? 0) + 1;
		return out;
	};
	const modules = tally(resources.data, (r) => r.type === 'module');
	const notes = tally(resources.data, (r) => r.type === 'shortNote');
	const videoCounts = tally(videos.data);
	const examCounts = tally(exams.data);

	return (courses.data ?? []).map((c) => ({
		id: c.id,
		name: c.name,
		modules: modules[c.id] ?? 0,
		notes: notes[c.id] ?? 0,
		videos: videoCounts[c.id] ?? 0,
		exams: examCounts[c.id] ?? 0
	}));
};
