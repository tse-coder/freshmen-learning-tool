<script lang="ts">
	import { onDestroy } from 'svelte';
	import { inTelegram, webApp } from '../telegram';
	import Button from './Button.svelte';

	/**
	 * The screen's primary action. Inside Telegram this drives the native
	 * MainButton at the bottom of the client; elsewhere it renders a fixed
	 * in-page button in the same place.
	 */
	let {
		text,
		onclick,
		disabled = false,
		loading = false,
		bare = false
	}: {
		text: string;
		onclick: () => void;
		disabled?: boolean;
		loading?: boolean;
		/** fallback bar without background, for full-screen dark pages */
		bare?: boolean;
	} = $props();

	const native = inTelegram() && !!webApp()?.MainButton;
	const handler = () => {
		if (!disabled && !loading) onclick();
	};

	if (native) {
		webApp()!.MainButton.onClick(handler);
	}

	$effect(() => {
		if (!native) return;
		const mb = webApp()!.MainButton;
		mb.setParams({ text, is_visible: true, is_active: !disabled });
		if (loading) mb.showProgress(false);
		else mb.hideProgress();
	});

	onDestroy(() => {
		if (!native) return;
		const mb = webApp()!.MainButton;
		mb.offClick(handler);
		mb.hideProgress();
		mb.hide();
	});
</script>

{#if !native}
	<div class="h-20"></div>
	<div
		class="{bare ? '' : 'glass-bar'} fixed inset-x-0 bottom-0 z-50 px-4 pt-3"
		style="padding-bottom: calc(var(--safe-bottom) + 0.75rem)"
	>
		<div class="mx-auto max-w-2xl">
			<Button full size="lg" {disabled} {loading} onclick={handler} class={bare ? 'bg-white! text-[#1a2452]!' : ''}>{text}</Button>
		</div>
	</div>
{/if}
