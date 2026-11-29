import type { PageLoad } from './$types';
import type { Course, ExamResource, Resource } from '../../../types/types';
import {
	ensureCourses,
	ensureAllCourseResources,
	ensureExams
} from '../../../lib/stores/cacheContext';

export const load: PageLoad = async ({ params, fetch }) => {
	const courseId = params.course;

	let course: Course | null = null;
	try {
		course = (await ensureCourses(fetch)).find((c) => c.id === courseId) ?? null;
	} catch (err) {
		console.error('Failed to fetch courses:', err);
	}

	// Not awaited: the page renders immediately and shows skeletons meanwhile.
	const content: Promise<{ resources: Resource[]; exams: ExamResource[] }> = Promise.all([
		ensureAllCourseResources(courseId, fetch),
		ensureExams(courseId, fetch)
	]).then(([resources, exams]) => ({ resources, exams }));

	return { courseId, course, content };
};
