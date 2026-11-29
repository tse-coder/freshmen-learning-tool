import { redirect } from '@sveltejs/kit';
import { isOnboarded } from '$lib/onboarding';
import { ensureCourses } from '$lib/stores/cacheContext';
import type { PageLoad } from './$types';

// Client-only (ssr=false in +layout.ts), so localStorage is available here.
export const load: PageLoad = async ({ fetch }) => {
	if (!(await isOnboarded())) redirect(307, '/welcome');
	const courses = await ensureCourses(fetch).catch(() => []);
	return { courses };
};
