<script lang="ts">
	import { User } from 'lucide-svelte';
	import { avatarUrl } from '../stores/avatar';

	/** The signed-in user's Telegram photo; a person icon if Telegram has none. */
	let {
		size = 48,
		class: klass = '',
		ring = true,
		onDark = true
	}: {
		size?: number;
		class?: string;
		ring?: boolean;
		/** true when placed on the dark brand hero; false on normal surfaces */
		onDark?: boolean;
	} = $props();

	let failed = $state(false);
	$effect(() => {
		$avatarUrl;
		failed = false;
	});
</script>

<div
	class="relative shrink-0 overflow-hidden rounded-full {ring ? 'ring-2 ring-white/30' : ''} {klass}"
	style="width: {size}px; height: {size}px"
>
	{#if $avatarUrl && !failed}
		<img src={$avatarUrl} alt="Your profile" class="h-full w-full object-cover" onerror={() => (failed = true)} />
	{:else}
		<div
			class="grid h-full w-full place-items-center {onDark
				? 'bg-gradient-to-b from-white/25 to-white/10 text-white/90'
				: 'bg-accent-soft text-accent'}"
		>
			<User style="width: {size * 0.5}px; height: {size * 0.5}px" strokeWidth={1.75} />
		</div>
	{/if}
</div>
