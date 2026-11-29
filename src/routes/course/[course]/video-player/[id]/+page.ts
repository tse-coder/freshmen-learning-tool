import type { PageLoad } from './$types';
import type { VideoResource } from '../../../../../types/types';
import { ensureCourses, ensureVideos } from '../../../../../lib/stores/cacheContext';

function extractYouTubeId(url: string | undefined) {
	if (!url) return '';
	try {
		if (url.includes('/embed/')) return url.split('/embed/')[1].split(/[?&]/)[0];
		const v = url.match(/[?&]v=([^&]+)/);
		if (v?.[1]) return v[1];
		const m = url.match(/youtu\.be\/(.+)$/);
		if (m?.[1]) return m[1].split(/[?&]/)[0];
		const parts = url.split('/');
		return parts[parts.length - 1].split(/[?&]/)[0];
	} catch {
		return '';
	}
}

export const load: PageLoad = async ({ params, fetch }) => {
	const courseId = params.course;
	try {
		const [videos, courses] = await Promise.all([
			ensureVideos(courseId, fetch) as Promise<VideoResource[]>,
			ensureCourses(fetch).catch(() => [])
		]);
		const video = videos.find((v) => String(v.id) === String(params.id));
		return {
			courseId,
			id: params.id,
			courseName: courses.find((c) => c.id === courseId)?.name ?? '',
			videoId: extractYouTubeId(video?.url),
			title: video?.title ?? 'Video not available',
			upNext: videos.filter((v) => String(v.id) !== String(params.id))
		};
	} catch (err) {
		console.error('Failed to load videos for course:', err);
		return { courseId, id: params.id, courseName: '', videoId: '', title: 'Video not available', upNext: [] };
	}
};
