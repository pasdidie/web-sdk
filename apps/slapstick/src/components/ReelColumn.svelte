<script lang="ts">
	/**
	 * One reel of the board. The strip smears vertically in proportion to its
	 * real speed (BlurFilter driven by the measured velocity of the reel, so
	 * the wind-up, the full-speed run and the brake all blur by the right
	 * amount, including the pre-spin before the RGS answers, which used to
	 * slide sharp stills). When it stops, the column takes a short damped
	 * squash around its centre on top of the SDK's bounce-back, so each reel
	 * lands with some weight.
	 */
	import type { Snippet } from 'svelte';
	import { onDestroy, onMount } from 'svelte';
	import { BlurFilter } from 'pixi.js';
	import { Container } from 'pixi-svelte';
	import { stateBet } from 'state-shared';

	import type { Reel } from '../game/stateGame.svelte';
	import { BOARD_SIZES, SYMBOL_SIZE } from '../game/constants';
	import { getSymbolX } from '../game/utils';
	import { ANIMATION_CONFIG, prefersReducedMotion } from '../game/animationConfig';

	type Props = { reel: Reel; reelIndex: number; children: Snippet };

	const props: Props = $props();
	const cfg = ANIMATION_CONFIG.reels;
	const reduced = prefersReducedMotion();

	const blur = new BlurFilter({ strengthX: 0, strengthY: 0, quality: 1 }); // perf: 1 pass (was 3), the shipped *_blur sprites carry the streak
	onDestroy(() => blur.destroy());

	// Reel speed (board px per ms), measured on the first symbol's y. The SDK
	// re-bases the symbol list when it adds padding, which shows up as a jump
	// of a symbol or more in a single frame: those frames keep the last speed.
	let speed = $state(0);
	onMount(() => {
		if (reduced) return;
		let lastY: number | null = null;
		let lastT = 0;
		let frame = requestAnimationFrame(function tick(ts) {
			const sym = props.reel.reelState.symbols[0];
			const y = sym ? sym.symbolY() : 0;
			if (lastY !== null && ts > lastT) {
				const dy = y - lastY;
				const dt = ts - lastT;
				if (Math.abs(dy) < SYMBOL_SIZE * 0.9) {
					const v = Math.abs(dy) / dt;
					// fast attack, softer release: the smear fades as the reel brakes
					speed += (v - speed) * (v > speed ? 0.6 : 0.3);
				}
			}
			if (props.reel.reelState.motion === 'stopped' && speed < 0.05) speed = 0;
			lastY = y;
			lastT = ts;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	// ~4.4 px/ms at full speed -> cfg.spinBlur
	const blurStrength = $derived(reduced ? 0 : Math.min(cfg.spinBlur, (speed / 4.4) * cfg.spinBlur));
	$effect(() => {
		blur.strengthY = blurStrength;
	});
	const filters = $derived(blurStrength > 0.4 ? [blur] : []);

	// Landing squash: damped oscillation, triggered on the spinning/bouncing -> stopped edge.
	let landT = $state(-1);
	let prevMotion = props.reel.reelState.motion;
	let frame = 0;
	$effect(() => {
		const motion = props.reel.reelState.motion;
		if (motion === 'stopped' && prevMotion !== 'stopped' && !reduced) {
			cancelAnimationFrame(frame);
			const start = performance.now();
			const tick = (ts: number) => {
				landT = (ts - start) / 1000;
				if (landT > cfg.landSquashSeconds) {
					landT = -1;
					return;
				}
				frame = requestAnimationFrame(tick);
			};
			frame = requestAnimationFrame(tick);
		}
		if (motion !== 'stopped' && prevMotion === 'stopped' && !reduced) {
			// round 5b (A6): a 70 ms anticipation dip against the spin before the strip runs
			cancelAnimationFrame(dipFrame);
			const start = performance.now();
			const tick = (ts: number) => {
				const u = (ts - start) / 110; // round 6 (N2): ~7 frames, reads as a wind-up
				if (u >= 1) {
					dip = 0;
					return;
				}
				dip = Math.sin(Math.max(0, u) * Math.PI);
				dipFrame = requestAnimationFrame(tick);
			};
			dipFrame = requestAnimationFrame(tick);
		}
		prevMotion = motion;
	});
	let dip = $state(0);
	let dipFrame = 0;
	onDestroy(() => cancelAnimationFrame(dipFrame));
	onDestroy(() => cancelAnimationFrame(frame));

	// round 6 (N2): one squash lobe (~120 ms) decaying exp(-6t), no rubbery
	// second swing; the SDK's linear bounce-back gets a backOut tail (the strip
	// passes its rest line by ~2.5 % of a symbol and settles, ~180 ms in all)
	const turboK = $derived(stateBet.isTurbo ? 0.55 : 1);
	const squash = $derived(landT < 0 || landT * 26 > Math.PI ? 0 : cfg.landSquash * turboK * Math.exp(-landT * 6) * Math.sin(landT * 26));
	const settle = $derived(landT < 0 || landT > 0.12 ? 0 : -SYMBOL_SIZE * 0.025 * turboK * Math.sin((landT / 0.12) * Math.PI) * (1 - landT / 0.12));
	const columnX = $derived(getSymbolX(props.reelIndex));
</script>

<Container
	x={columnX}
	y={BOARD_SIZES.height / 2 - dip * SYMBOL_SIZE * 0.09 + settle}
	pivot={{ x: columnX, y: BOARD_SIZES.height / 2 }}
	scale={{ x: 1 + squash * 0.5, y: 1 - squash }}
	{filters}
>
	{@render props.children()}
</Container>
