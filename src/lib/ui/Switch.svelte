<script lang="ts">
	import { haptic } from '../telegram';

	let {
		checked = $bindable(false),
		label,
		onchange
	}: { checked: boolean; label: string; onchange?: (v: boolean) => void } = $props();

	function toggle() {
		checked = !checked;
		haptic.select();
		onchange?.(checked);
	}
</script>

<button
	type="button"
	role="switch"
	aria-checked={checked}
	aria-label={label}
	onclick={toggle}
	class="relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-200 {checked ? 'bg-accent' : 'bg-muted/30'}"
>
	<span
		class="absolute top-[2px] left-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-md transition-transform duration-200 {checked ? 'translate-x-5' : ''}"
	></span>
</button>
