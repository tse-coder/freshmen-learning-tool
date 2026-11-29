<script lang="ts">
	import { Search, X } from 'lucide-svelte';

	let {
		value = $bindable(''),
		placeholder = 'Search',
		onsubmit,
		variant = 'default',
		class: klass = ''
	}: {
		value?: string;
		placeholder?: string;
		onsubmit?: (v: string) => void;
		/** 'hero' = translucent white field for use on a dark header */
		variant?: 'default' | 'hero';
		class?: string;
	} = $props();
	const hero = $derived(variant === 'hero');
</script>

<form
	role="search"
	class="relative {klass}"
	onsubmit={(e) => {
		e.preventDefault();
		onsubmit?.(value);
		(document.activeElement as HTMLElement | null)?.blur();
	}}
>
	<Search class="pointer-events-none absolute top-1/2 left-3 h-[18px] w-[18px] -translate-y-1/2 {hero ? 'text-white/70' : 'text-muted'}" />
	<input
		type="search"
		bind:value
		{placeholder}
		enterkeyhint="search"
		class="h-11 w-full rounded-xl pr-10 pl-10 text-[15px] [&::-webkit-search-cancel-button]:hidden
			{hero
				? 'border border-white/15 bg-white/10 text-white placeholder:text-white/60 focus:border-white/30 focus:ring-2 focus:ring-white/25'
				: 'border-0 bg-surface text-fg placeholder:text-muted focus:ring-2 focus:ring-accent'}"
	/>
	{#if value}
		<button
			type="button"
			aria-label="Clear search"
			class="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full {hero ? 'text-white/70' : 'text-muted'}"
			onclick={() => (value = '')}
		>
			<X class="h-4 w-4" />
		</button>
	{/if}
</form>
