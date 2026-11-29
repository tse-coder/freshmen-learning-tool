<script lang="ts">
	import { page } from '$app/state';
	import { CircleAlert, SearchX } from 'lucide-svelte';
	import EmptyState from '$lib/ui/EmptyState.svelte';
	import Button from '$lib/ui/Button.svelte';

	const notFound = $derived(page.status === 404);
</script>

<svelte:head><title>{notFound ? 'Not found' : 'Error'} · FreshHub</title></svelte:head>

<div class="pt-16">
	<EmptyState
		icon={notFound ? SearchX : CircleAlert}
		title={notFound ? "We couldn't find that" : 'Something went wrong'}
		message={notFound ? 'The page or exam may have been moved.' : 'Please check your connection and try again.'}
	>
		{#snippet action()}
			<div class="flex gap-2">
				{#if !notFound}<Button variant="secondary" onclick={() => location.reload()}>Try again</Button>{/if}
				<Button href="/">Go home</Button>
			</div>
		{/snippet}
	</EmptyState>
</div>
