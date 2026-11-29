import type { PageLoad } from './$types';
import { ensureAllExams, ensureCourses } from '$lib/stores/cacheContext';

export const load: PageLoad = ({ fetch }) => {
	// Streamed so the tab opens instantly with skeletons
	const content = Promise.all([ensureAllExams(fetch), ensureCourses(fetch)]).then(([exams, courses]) => ({
		exams,
		courses
	}));
	return { content };
};
