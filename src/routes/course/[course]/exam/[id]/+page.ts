import { error } from '@sveltejs/kit';
import { ensureCourses, ensureExams } from '$lib/stores/cacheContext';
import { fetchQuestionsByExamId } from '../../../../../api/fetcher';
import type { ExamQuestion } from '../../../../../types/types';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, fetch }) => {
	const courseId = decodeURIComponent(params.course);
	const examId = decodeURIComponent(params.id);

	const [exams, courses] = await Promise.all([
		ensureExams(courseId, fetch),
		ensureCourses(fetch).catch(() => [])
	]);
	const exam = exams.find((e) => e.id === examId);
	if (!exam) error(404, 'Exam not found');

	const examQuestions = (await fetchQuestionsByExamId(examId, fetch)) as ExamQuestion[];

	return {
		courseId,
		courseName: courses.find((c) => c.id === courseId)?.name ?? '',
		exam,
		examQuestions
	};
};
