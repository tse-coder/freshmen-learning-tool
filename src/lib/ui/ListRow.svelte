<script lang="ts">
	import type { Snippet } from 'svelte';
	import { ChevronRight } from 'lucide-svelte';

	interface Props {
		title: string;
		subtitle?: string;
		href?: string;
		onclick?: () => void;
		chevron?: boolean;
		danger?: boolean;
		leading?: Snippet;
		trailing?: Snippet;
	}
	let { title, subtitle, href, onclick, chevron = true, danger = false, leading, trailing }: Props =
		$props();
</script>

{#snippet body()}
	{#if leading}
		<div class="shrink-0">{@render leading()}</div>
	{/if}
	<div class="min-w-0 flex-1">
		<div class="line-clamp-2 text-[15px] leading-snug font-medium {danger ? 'text-danger' : 'text-fg'}">
			{title}
		</div>
		{#if subtitle}
			<div class="mt-0.5 truncate text-[13px] text-muted">{subtitle}</div>
		{/if}
	</div>
	{#if trailing}
		<div class="shrink-0">{@render trailing()}</div>
	{/if}
	{#if chevron && (href || onclick)}
		<ChevronRight class="h-5 w-5 shrink-0 text-muted/70" />
	{/if}
{/snippet}

{#if href}
	<a {href} class="flex min-h-14 items-center gap-3 px-4 py-2.5 transition-colors active:bg-surface-2">
		{@render body()}
	</a>
{:else if onclick}
	<button
		type="button"
		{onclick}
		class="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left transition-colors active:bg-surface-2"
	>
		{@render body()}
	</button>
{:else}
	<div class="flex min-h-14 items-center gap-3 px-4 py-2.5">{@render body()}</div>
{/if}
