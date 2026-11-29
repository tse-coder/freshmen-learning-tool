<script lang="ts">
	import type { Snippet } from 'svelte';
	let { title, subtitle, trailing }: { title: string; subtitle?: string; trailing?: Snippet } =
		$props();
</script>

<header class="flex items-end justify-between gap-3 px-1 pt-4 pb-3">
	<div class="min-w-0">
		<h1 class="truncate text-[28px] leading-tight font-bold tracking-tight">{title}</h1>
		{#if subtitle}
			<p class="mt-0.5 text-sm text-muted">{subtitle}</p>
		{/if}
	</div>
	{#if trailing}{@render trailing()}{/if}
</header>
