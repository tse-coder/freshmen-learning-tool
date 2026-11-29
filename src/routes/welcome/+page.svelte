<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { GraduationCap } from 'lucide-svelte';
	import { markOnboarded } from '$lib/onboarding';
	import { webApp, haptic, setHeaderColor, setBottomColor, syncChromeColors } from '$lib/telegram';
	import { authUser } from '$lib/stores/auth';
	import { theme } from '$lib/stores/themeStore';
	import { HERO_TOP, HERO_BOTTOM } from '$lib/brand';
	import { courseMeta } from '$lib/courseMeta';
	import Avatar from '$lib/ui/Avatar.svelte';
	import MainButton from '$lib/ui/MainButton.svelte';
	import Lottie from '../../components/Lottie.svelte';

	const tgUser = webApp()?.initDataUnsafe?.user;
	const firstName = $derived($authUser?.first_name ?? tgUser?.first_name ?? '');

	// Subject animations orbiting the avatar (positions in % of the stage)
	const orbit = [
		{ subject: 'Maths', style: 'top: 2%; left: 4%', size: 76, delay: 0 },
		{ subject: 'Chemistry', style: 'top: 0%; right: 6%', size: 70, delay: 0.9 },
		{ subject: 'Geography', style: 'top: 42%; right: -2%', size: 56, delay: 1.5 },
		{ subject: 'Physics', style: 'bottom: 2%; right: 8%', size: 78, delay: 0.4 },
		{ subject: 'Biology', style: 'bottom: 6%; left: 2%', size: 68, delay: 1.2 },
		{ subject: 'Economics', style: 'top: 44%; left: -4%', size: 54, delay: 2 }
	];

	$effect(() => {
		setHeaderColor(HERO_TOP[$theme]);
		setBottomColor(HERO_BOTTOM[$theme]);
	});

	onMount(() => {
		// Seeing the welcome screen once is enough, even if it's closed right away
		markOnboarded();
		return () => syncChromeColors();
	});

	function start() {
		haptic.tap('medium');
		goto('/', { replaceState: true });
	}
</script>

<svelte:head><title>Welcome · FreshHub</title></svelte:head>

<section
	class="brand-hero full relative -mx-4 flex min-h-[100svh] flex-col items-center overflow-hidden px-6 text-center text-white"
	style="margin-top: calc(-1 * var(--safe-top)); padding-top: calc(var(--safe-top) + 1.5rem); padding-bottom: calc(var(--safe-bottom) + 6rem)"
>
	<div class="hero-dots" aria-hidden="true"></div>

	<div class="relative flex items-center gap-2 text-sm font-semibold tracking-wide text-white/80">
		<span class="grid h-7 w-7 place-items-center rounded-lg bg-white/15 ring-1 ring-white/20">
			<GraduationCap class="h-4 w-4" />
		</span>
		FreshHub
	</div>

	<div class="relative flex w-full flex-1 flex-col items-center justify-center">
		<!-- Stage: avatar with orbiting subject animations -->
		<div class="relative h-[300px] w-full max-w-[330px]" aria-hidden="true">
			<div class="glow absolute top-1/2 left-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full"></div>
			<div class="ring-orbit absolute top-1/2 left-1/2 h-[230px] w-[230px] -translate-x-1/2 -translate-y-1/2 rounded-full"></div>
			<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full p-2 ring-1 ring-white/20">
				<Avatar size={112} />
			</div>
			{#each orbit as o (o.subject)}
				<div
					class="float subject-disc absolute grid place-items-center"
					style="{o.style}; width: {o.size}px; height: {o.size}px; --h: {courseMeta(o.subject).hue}; animation-delay: {o.delay}s"
				>
					<Lottie
						path="/lottie/{o.subject}.json"
						loop={true}
						rendererSettings={{ preserveAspectRatio: 'xMidYMid meet' }}
						className="h-[80%] w-[80%]"
					/>
				</div>
			{/each}
		</div>

		<h1 class="mt-8 text-[30px] leading-tight font-bold tracking-tight">
			Welcome{firstName ? `, ${firstName}` : ''}!
		</h1>
		<p class="mt-2 text-[15px] text-white/70">Your freshman year, all in one place.</p>
		<p class="mt-5 rounded-full bg-emerald-400/15 px-3.5 py-1.5 text-[13px] font-medium text-emerald-100 ring-1 ring-emerald-300/25">
			Completely free
		</p>
	</div>
</section>

<MainButton text="Get started" onclick={start} bare />

<style>
	.glow {
		background: radial-gradient(circle, hsl(222 95% 70% / 0.4), transparent 70%);
	}
	/* faint orbit line behind the subjects */
	.ring-orbit {
		border: 1px dashed rgb(255 255 255 / 0.12);
	}
	.float {
		animation: float 6s ease-in-out infinite;
	}
	@keyframes float {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(-8px);
		}
	}
</style>
