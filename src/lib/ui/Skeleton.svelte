<script lang="ts">
	let { class: klass = '' }: { class?: string } = $props();
</script>

<div class="animate-pulse rounded-lg bg-surface-2 {klass}" aria-hidden="true"></div>
