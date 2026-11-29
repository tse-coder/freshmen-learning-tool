<script lang="ts">
	import type { Snippet } from 'svelte';
	import { fade, fly } from 'svelte/transition';
	import { X } from 'lucide-svelte';

	let {
		open = $bindable(false),
		title,
		children
	}: { open: boolean; title?: string; children: Snippet } = $props();

	let panel: HTMLDivElement | undefined = $state();

	$effect(() => {
		if (open) panel?.focus();
	});

	function onkeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') open = false;
	}
</script>

<svelte:window onkeydown={open ? onkeydown : undefined} />

{#if open}
	<div class="fixed inset-0 z-[60] flex items-end justify-center">
		<button
			type="button"
			aria-label="Close"
			class="absolute inset-0 bg-black/45"
			transition:fade={{ duration: 150 }}
			onclick={() => (open = false)}
		></button>
		<div
			bind:this={panel}
			role="dialog"
			aria-modal="true"
			aria-label={title}
			tabindex="-1"
			transition:fly={{ y: 400, duration: 220 }}
			class="glass-bar on-surface relative max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border-t border-line px-4 pt-2 outline-none"
			style="padding-bottom: calc(var(--safe-bottom) + 1rem)"
		>
			<div class="mx-auto mb-2 h-1 w-10 rounded-full bg-muted/30"></div>
			{#if title}
				<div class="mb-3 flex items-center justify-between">
					<h2 class="text-lg font-semibold">{title}</h2>
					<button
						type="button"
						class="grid h-8 w-8 place-items-center rounded-full bg-surface-2 text-muted"
						aria-label="Close"
						onclick={() => (open = false)}
					>
						<X class="h-4 w-4" />
					</button>
				</div>
			{/if}
			{@render children()}
		</div>
	</div>
{/if}
