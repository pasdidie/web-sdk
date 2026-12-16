<script lang="ts">
	/**
	 * Opening of the show (docs/CONCEPT.md section 4 "Chargement"): a
	 * projectionist's countdown leader 3-2-1 with the sweeping hand, then the
	 * SLAPSTICK title card fades in on the logo emblem. Same contract as
	 * LoaderBase.svelte: covers the game (z-index 999) and unmounts once done.
	 * Reduced motion: no countdown, title card only.
	 */
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import { waitForTimeout } from 'utils-shared/wait';

	import assets from '../game/assets';
	import { stateApp } from '../game/stateApp';
	import { prefersReducedMotion } from '../game/animationConfig';

	type Props = { oncomplete?: () => void };
	const props: Props = $props();

	const logoSrc = (assets as any).title_logo?.src ?? '';
	const STEP_MS = 900;

	let loading = $state(true);
	let count = $state<number | null>(3);

	onMount(async () => {
		// user 2026-12-10: the template's black screen with the purple progress
		// bar must never show -> the leader keeps counting until every game
		// asset is loaded, then the title card, then the game's own title screen
		const t0 = performance.now();
		do {
			if (!prefersReducedMotion()) {
				for (const n of [3, 2, 1]) {
					count = n;
					// round 1 (judge C: 11 s to the first spin): the leader only
					// runs while the assets are still loading
					// round 7b (T12): it is cut within 100 ms of the load (after 450 ms at least)
					const s0 = performance.now();
					while (performance.now() - s0 < STEP_MS && !(stateApp.loaded && performance.now() - t0 > 450)) await waitForTimeout(50);
					if (stateApp.loaded) break;
				}
			} else {
				count = null;
				await waitForTimeout(300);
			}
		} while (!stateApp.loaded && performance.now() - t0 < 30000); // cap: never hide an auth/RGS error modal forever
		count = null;
		await waitForTimeout(350);
		loading = false;
		performance.mark('sl:leader');
		props.oncomplete?.();
	});
</script>

{#if loading}
	<div class="wrap" transition:fade={{ duration: 300 }}>
		{#if count !== null}
			{#key count}
				<div class="leader">
					<div class="ring outer"></div>
					<div class="ring inner"></div>
					<div class="cross h"></div>
					<div class="cross v"></div>
					<div class="sweep"></div>
					<span class="digit">{count}</span>
				</div>
			{/key}
		{:else}
			<div class="title" in:fade={{ duration: 200 }}>
				<img src={logoSrc} alt="SLAPSTICK" draggable="false" />
			</div>
		{/if}
		<div class="grain"></div>
	</div>
{/if}

<style lang="scss">
	.wrap {
		position: absolute;
		inset: 0;
		z-index: 999;
		background: #0d0d0d;
		display: flex;
		justify-content: center;
		align-items: center;
		overflow: hidden;
		color: #eeeeee;
		animation: flicker 0.18s steps(2) infinite;
	}

	.leader {
		position: relative;
		width: 62vmin;
		height: 62vmin;
		background: #878787;
	}
	.ring {
		position: absolute;
		border-radius: 50%;
		border: 0.8vmin solid #eeeeee;
		inset: 6%;
	}
	.ring.inner {
		inset: 14%;
	}
	.cross {
		position: absolute;
		background: #eeeeee;
	}
	.cross.h {
		left: 0;
		right: 0;
		top: calc(50% - 0.3vmin);
		height: 0.6vmin;
	}
	.cross.v {
		top: 0;
		bottom: 0;
		left: calc(50% - 0.3vmin);
		width: 0.6vmin;
	}
	.sweep {
		position: absolute;
		inset: 6%;
		border-radius: 50%;
		background: conic-gradient(rgba(13, 13, 13, 0.55) 0deg, rgba(13, 13, 13, 0.55) var(--a), transparent var(--a));
		animation: sweep 0.9s linear forwards;
	}
	.digit {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: 'Limelight', serif;
		font-size: 34vmin;
		line-height: 1;
		color: #0d0d0d;
		text-shadow: 0 0 1px #eeeeee;
	}

	.title {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: center;
		img {
			width: min(86vw, 150vmin);
		}
	}

	.grain {
		position: absolute;
		inset: -50%;
		pointer-events: none;
		opacity: 0.12;
		background-image: repeating-radial-gradient(circle at 17% 32%, #fff 0 0.6px, transparent 0.6px 3px);
		animation: grain 0.25s steps(3) infinite;
	}

	@property --a {
		syntax: '<angle>';
		inherits: false;
		initial-value: 0deg;
	}
	@keyframes sweep {
		to {
			--a: 360deg;
		}
	}
	@keyframes flicker {
		50% {
			filter: brightness(0.94);
		}
	}
	@keyframes grain {
		33% {
			transform: translate(-3%, 2%);
		}
		66% {
			transform: translate(2%, -3%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.wrap,
		.grain,
		.sweep {
			animation: none;
		}
	}
</style>
