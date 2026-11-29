import type { PageLoad } from './$types';
import type { Course } from '../../types/types';
import { ensureCourses } from '../../lib/stores/cacheContext';

export const load: PageLoad = async ({ fetch }) => {
	try {
		return { courses: await ensureCourses(fetch), failed: false };
	} catch (err) {
		console.error('Failed to fetch courses:', err);
		return { courses: [] as Course[], failed: true };
	}
};
