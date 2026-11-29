<script lang="ts">
	import { navigating } from '$app/state';

	// Only show the bar for navigations that take a moment, to avoid flicker.
	let visible = $state(false);
	$effect(() => {
		if (navigating.to) {
			const t = setTimeout(() => (visible = true), 150);
			return () => clearTimeout(t);
		}
		visible = false;
	});
</script>

{#if visible}
	<div class="fixed inset-x-0 top-0 z-[70] h-0.5 overflow-hidden" aria-hidden="true">
		<div class="nav-progress h-full w-1/3 bg-accent"></div>
	</div>
{/if}

<style>
	.nav-progress {
		animation: slide 1s ease-in-out infinite;
	}
	@keyframes slide {
		from {
			transform: translateX(-100%);
		}
		to {
			transform: translateX(300%);
		}
	}
</style>
