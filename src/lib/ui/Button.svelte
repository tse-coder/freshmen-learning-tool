<script lang="ts">
	import type { Snippet } from 'svelte';

	type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';
	interface Props {
		variant?: Variant;
		size?: 'sm' | 'md' | 'lg';
		href?: string;
		type?: 'button' | 'submit';
		disabled?: boolean;
		loading?: boolean;
		full?: boolean;
		class?: string;
		onclick?: (e: MouseEvent) => void;
		children: Snippet;
	}

	let {
		variant = 'primary',
		size = 'md',
		href,
		type = 'button',
		disabled = false,
		loading = false,
		full = false,
		class: klass = '',
		onclick,
		children
	}: Props = $props();

	const variants: Record<Variant, string> = {
		primary: 'bg-accent text-accent-fg',
		secondary: 'bg-surface-2 text-fg',
		ghost: 'bg-transparent text-accent',
		danger: 'bg-danger/12 text-danger'
	};
	const sizes = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-4 text-[15px]', lg: 'h-13 px-5 text-base' };

	const classes = $derived(
		`pressable inline-flex select-none items-center justify-center gap-2 rounded-xl font-semibold
		 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]}
		 ${full ? 'w-full' : ''} ${klass}`
	);
</script>

{#if href && !disabled}
	<a {href} class={classes}>{@render children()}</a>
{:else}
	<button {type} class={classes} disabled={disabled || loading} {onclick} aria-busy={loading}>
		{#if loading}
			<span class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></span>
		{/if}
		{@render children()}
	</button>
{/if}
