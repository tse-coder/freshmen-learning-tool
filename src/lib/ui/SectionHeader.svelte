<script lang="ts">
	let { title, href, action = 'See all' }: { title: string; href?: string; action?: string } =
		$props();
</script>

<div class="mb-2 flex items-baseline justify-between px-1">
	<h2 class="text-lg font-semibold">{title}</h2>
	{#if href}
		<a {href} class="text-sm font-medium text-accent">{action}</a>
	{/if}
</div>
