<script lang="ts">
	import { haptic } from '../telegram';

	type Item = { value: string; label: string };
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

<div class="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 {klass}">
	{#each items as item (item.value)}
		<button
			type="button"
			aria-pressed={value === item.value}
			onclick={() => select(item.value)}
			class="h-8 shrink-0 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors
				{value === item.value ? 'bg-accent text-accent-fg' : 'bg-surface text-fg'}"
		>
			{item.label}
		</button>
	{/each}
</div>
