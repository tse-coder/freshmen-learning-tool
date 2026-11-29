<script lang="ts">
	import { courseMeta } from '../courseMeta';

	let { name, size = 'md' }: { name: string | undefined | null; size?: 'sm' | 'md' | 'lg' | 'xl' } =
		$props();
	const meta = $derived(courseMeta(name));
	const box = { sm: 'h-9 w-9 rounded-lg', md: 'h-11 w-11 rounded-xl', lg: 'h-12 w-12 rounded-2xl', xl: 'h-16 w-16 rounded-2xl' };
	const icon = { sm: 'h-[18px] w-[18px]', md: 'h-5 w-5', lg: 'h-6 w-6', xl: 'h-8 w-8' };
</script>

<div class="subject-tint grid shrink-0 place-items-center {box[size]}" style="--h: {meta.hue}">
	<meta.icon class={icon[size]} />
</div>
