<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Inbox } from 'lucide-svelte';

	let {
		icon: Icon = Inbox,
		title,
		message,
		action
	}: { icon?: typeof Inbox; title: string; message?: string; action?: Snippet } = $props();
</script>

<div class="flex flex-col items-center px-6 py-12 text-center">
	<div class="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-surface-2 text-muted">
		<Icon class="h-7 w-7" />
	</div>
	<h3 class="text-base font-semibold">{title}</h3>
	{#if message}
		<p class="mt-1 max-w-xs text-sm text-muted">{message}</p>
	{/if}
	{#if action}
		<div class="mt-4">{@render action()}</div>
	{/if}
</div>
