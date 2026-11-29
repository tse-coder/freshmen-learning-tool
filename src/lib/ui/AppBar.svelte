<script lang="ts">
	import { ChevronLeft } from 'lucide-svelte';
	import type { Snippet } from 'svelte';

	/** Compact sticky bar for detail pages. In Telegram the native BackButton is used instead. */
	let {
		title,
		showBack = true,
		onback,
		trailing
	}: { title: string; showBack?: boolean; onback?: () => void; trailing?: Snippet } = $props();
</script>

<div
	class="sticky top-0 z-40 bg-bg/85 backdrop-blur-md"
	style="padding-top: var(--safe-top)"
>
	<div class="mx-auto flex h-12 max-w-2xl items-center gap-1 px-2">
		{#if showBack}
			<button
				type="button"
				aria-label="Back"
				onclick={onback}
				class="grid h-10 w-10 place-items-center rounded-full text-accent active:bg-surface-2"
			>
				<ChevronLeft class="h-6 w-6" />
			</button>
		{:else}
			<div class="w-2"></div>
		{/if}
		<h1 class="min-w-0 flex-1 truncate text-[17px] font-semibold">{title}</h1>
		{#if trailing}{@render trailing()}{/if}
	</div>
</div>
