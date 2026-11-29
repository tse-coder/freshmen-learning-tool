<!--
	Background for the glass style: one brand-blue hue family only.
	A soft glow from the top, a faint companion glow lower down and a very
	fine grain so frosted surfaces have something subtle to sit on.
	Static and filter-free, so it is cheap to render.
-->
<div class="glass-bg pointer-events-none fixed inset-0 -z-10" aria-hidden="true">
	<div class="glow glow-top"></div>
	<div class="glow glow-bottom"></div>
	<div class="grain"></div>
</div>

<style>
	.glass-bg {
		display: none;
		background: var(--app-bg);
	}
	:global(html.glass) .glass-bg {
		display: block;
	}
	.glow {
		position: absolute;
		inset: 0;
	}
	.glow-top {
		background: radial-gradient(120% 60% at 50% -10%, var(--glow-1), transparent 70%);
	}
	.glow-bottom {
		background: radial-gradient(90% 50% at 85% 105%, var(--glow-2), transparent 70%);
	}
	.grain {
		position: absolute;
		inset: 0;
		opacity: var(--grain-opacity);
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
	}
</style>
