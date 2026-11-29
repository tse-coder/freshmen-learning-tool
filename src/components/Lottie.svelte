<script lang="ts">
import { onMount, onDestroy } from 'svelte';
import lottie from 'lottie-web';
import type { AnimationItem } from 'lottie-web';

export let path: string; // URL to the Lottie JSON file
export let loop: boolean = true;
export let autoplay: boolean = true;
export let rendererSettings: any = { preserveAspectRatio: 'xMidYMid slice' };
export let className: string = '';
/** Only play while on screen; saves CPU/battery when many animations are in a list. */
export let playWhenVisible: boolean = false;

let container: HTMLDivElement;
let anim: AnimationItem | null = null;
let observer: IntersectionObserver | null = null;

onMount(() => {
	if (!container || !path) return;
	anim = lottie.loadAnimation({
		container,
		renderer: 'svg',
		loop,
		autoplay: autoplay && !playWhenVisible,
		path,
		rendererSettings
	});

	if (playWhenVisible && autoplay && 'IntersectionObserver' in window) {
		observer = new IntersectionObserver(
			([entry]) => {
				if (entry.isIntersecting) anim?.play();
				else anim?.pause();
			},
			{ rootMargin: '100px' }
		);
		observer.observe(container);
	} else if (playWhenVisible && autoplay) {
		anim.play();
	}
});

onDestroy(() => {
	observer?.disconnect();
	anim?.destroy();
});
</script>

<div bind:this={container} class={className} aria-hidden="true"></div>
