<script lang="ts">
	import { Search, X } from 'lucide-svelte';

	let {
		value = $bindable(''),
		placeholder = 'Search',
		onsubmit,
		class: klass = ''
	}: { value?: string; placeholder?: string; onsubmit?: (v: string) => void; class?: string } =
		$props();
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
	<Search class="pointer-events-none absolute top-1/2 left-3 h-[18px] w-[18px] -translate-y-1/2 text-muted" />
	<input
		type="search"
		bind:value
		{placeholder}
		enterkeyhint="search"
		class="h-11 w-full rounded-xl border-0 bg-surface pr-10 pl-10 text-[15px] text-fg placeholder:text-muted focus:ring-2 focus:ring-accent [&::-webkit-search-cancel-button]:hidden"
	/>
	{#if value}
		<button
			type="button"
			aria-label="Clear search"
			class="absolute top-1/2 right-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-muted"
			onclick={() => (value = '')}
		>
			<X class="h-4 w-4" />
		</button>
	{/if}
</form>
