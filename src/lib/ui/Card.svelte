<script lang="ts">
	import type { Snippet } from 'svelte';
	let {
		class: klass = '',
		padded = true,
		children
	}: { class?: string; padded?: boolean; children: Snippet } = $props();
</script>

<div class="rounded-card bg-surface {padded ? 'p-4' : ''} {klass}">
	{@render children()}
</div>
