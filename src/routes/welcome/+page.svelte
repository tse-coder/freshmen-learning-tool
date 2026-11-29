<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { fade } from 'svelte/transition';
	import { markOnboarded } from '$lib/onboarding';
	import { webApp, haptic } from '$lib/telegram';
	import MainButton from '$lib/ui/MainButton.svelte';
	import Lottie from '../../components/Lottie.svelte';

	const features = [
		{ icon: 'module', title: 'Every freshman module', text: 'Read official modules for all 19 subjects, anytime.' },
		{ icon: 'shortNote', title: 'Smart short notes', text: 'Summaries that get you exam-ready, fast.' },
		{ icon: 'video', title: 'Video lessons', text: 'Hand-picked videos for each course.' },
		{ icon: 'exam', title: 'Past exams & quizzes', text: 'Practice with real mid and final exams and get instant feedback.' }
	];

	let current = $state(0);
	let name = $state('');
	let timer: ReturnType<typeof setInterval>;
	let touchX = 0;

	function go(i: number) {
		current = (i + features.length) % features.length;
	}

	function restartAuto() {
		clearInterval(timer);
		timer = setInterval(() => go(current + 1), 3500);
	}

	onMount(() => {
		name = webApp()?.initDataUnsafe?.user?.first_name ?? '';
		restartAuto();
		return () => clearInterval(timer);
	});

	function start() {
		haptic.tap('medium');
		markOnboarded();
		goto('/', { replaceState: true });
	}
</script>

<svelte:head><title>Welcome · FreshHub</title></svelte:head>

<div class="flex min-h-[100svh] flex-col" style="padding-top: calc(var(--safe-top) + 2rem)">
	<header class="text-center">
		<div class="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-2xl font-black text-white shadow-lg">
			F
		</div>
		<h1 class="text-3xl font-bold tracking-tight">Hi{name ? `, ${name}` : ''}! 👋</h1>
		<p class="mx-auto mt-2 max-w-xs text-[15px] text-muted">
			Welcome to FreshHub — everything you need for your freshman year, in one place.
		</p>
	</header>

	<!-- Feature carousel (swipe or tap the dots) -->
	<section
		class="mt-10 flex flex-1 flex-col items-center"
		aria-roledescription="carousel"
		ontouchstart={(e) => (touchX = e.touches[0].clientX)}
		ontouchend={(e) => {
			const dx = e.changedTouches[0].clientX - touchX;
			if (Math.abs(dx) > 40) {
				go(current + (dx < 0 ? 1 : -1));
				haptic.select();
				restartAuto();
			}
		}}
	>
		<div class="relative h-64 w-full max-w-sm">
			{#key current}
				<div in:fade={{ duration: 250 }} class="absolute inset-0 flex flex-col items-center rounded-3xl bg-surface p-6 text-center">
					<Lottie path="/lottie/icons/{features[current].icon}.json" loop={false} className="h-28 w-28" />
					<h2 class="mt-3 text-xl font-semibold">{features[current].title}</h2>
					<p class="mt-1 text-[15px] text-muted">{features[current].text}</p>
				</div>
			{/key}
		</div>

		<div class="mt-5 flex gap-2" role="tablist" aria-label="Features">
			{#each features as f, i (f.icon)}
				<button
					type="button"
					role="tab"
					aria-selected={i === current}
					aria-label={f.title}
					onclick={() => {
						go(i);
						restartAuto();
					}}
					class="h-2 rounded-full transition-all {i === current ? 'w-6 bg-accent' : 'w-2 bg-muted/30'}"
				></button>
			{/each}
		</div>
	</section>

	<MainButton text="Get Started" onclick={start} />
</div>
