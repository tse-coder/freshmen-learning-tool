import { redirect } from '@sveltejs/kit';
import type { PageLoad } from './$types';

// Old "More …" links (/course/:id/module, /course/:id/exams?tab=mid, …) now map
// to tabs on the course page.
const TAB_FOR: Record<string, string> = {
	module: 'modules',
	modules: 'modules',
	shortnote: 'notes',
	notes: 'notes',
	video: 'videos',
	videos: 'videos',
	exams: 'exams',
	midexam: 'exams',
	finalexam: 'exams'
};

export const load: PageLoad = ({ params }) => {
	const tab = TAB_FOR[params.resource.toLowerCase()] ?? 'modules';
	redirect(307, `/course/${params.course}?tab=${tab}`);
};
