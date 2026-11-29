<script lang="ts">
	import type { Snippet } from 'svelte';
	let {
		title,
		class: klass = '',
		children
	}: { title?: string; class?: string; children: Snippet } = $props();
</script>

<section class={klass}>
	{#if title}
		<h2 class="mb-2 px-4 text-[13px] font-medium tracking-wide text-muted uppercase">{title}</h2>
	{/if}
	<div class="divide-y divide-line overflow-hidden rounded-card bg-surface">
		{@render children()}
	</div>
</section>
