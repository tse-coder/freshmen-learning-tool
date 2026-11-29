<script lang="ts">
	import { haptic } from '../telegram';

	type Item = { value: string; label: string; count?: number };
	let {
		items,
		value = $bindable(),
		onchange,
		class: klass = ''
	}: { items: Item[]; value: string; onchange?: (v: string) => void; class?: string } = $props();

	function select(v: string) {
		if (v === value) return;
		haptic.select();
		value = v;
		onchange?.(v);
	}
</script>

<div role="tablist" class="flex gap-1 rounded-xl bg-surface-2 p-1 {klass}">
	{#each items as item (item.value)}
		<button
			role="tab"
			type="button"
			aria-selected={value === item.value}
			onclick={() => select(item.value)}
			class="flex h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-lg px-1 text-[13px] font-semibold transition-all
				{value === item.value ? 'bg-surface text-fg shadow-sm' : 'text-muted'}"
		>
			<span class="truncate">{item.label}</span>
			{#if item.count !== undefined}
				<span class="text-[11px] font-medium tabular-nums {value === item.value ? 'text-accent' : 'text-muted/80'}">{item.count}</span>
			{/if}
		</button>
	{/each}
</div>
