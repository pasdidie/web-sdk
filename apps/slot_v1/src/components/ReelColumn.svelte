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

	// round 8 (P4: hard vertical streaks, aligned from column to column, at the start):
	// the smear ramps in with the spin (easeInQuad over 250 ms, each column 45 ms after
	// the one before), and at speed each column's strip runs a different fraction of a
	// symbol off its neighbours (the offset follows the speed, so it is 0 at rest)
	let spinT0 = $state(-1);
	let nowT = $state(0);
	$effect(() => {
		if (reduced) return;
		let f = requestAnimationFrame(function tick(ts) {
			nowT = ts;
			f = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(f);
	});
	const ramp = $derived.by(() => {
		if (spinT0 < 0) return 1;
		const u = Math.max(0, Math.min(1, (nowT - spinT0 - props.reelIndex * 45) / 250));
		return u * u;
	});
	const PHASE = [0, 0.31, 0.62];
	const phaseY = $derived(reduced ? 0 : (PHASE[props.reelIndex] ?? 0) * SYMBOL_SIZE * Math.max(0, Math.min(1, (speed - 1.6) / 2.6)));
	// ~4.4 px/ms at full speed -> cfg.spinBlur
	const blurStrength = $derived(reduced ? 0 : Math.min(cfg.spinBlur, (speed / 4.4) * cfg.spinBlur) * ramp);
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
		if (motion !== 'stopped' && prevMotion === 'stopped' && !reduced) spinT0 = performance.now();
		if (motion !== 'stopped' && prevMotion === 'stopped' && !reduced) {
			// round 5b (A6): a 70 ms anticipation dip against the spin before the strip runs
			cancelAnimationFrame(dipFrame);
			const start = performance.now();
			const tick = (ts: number) => {
				// round 7 (T8: the dip read as 2 to 3 px): up over 90 ms (cubicOut), then it
				// falls back with the spin over 150 ms (easeInQuad)
				const ms = ts - start;
				if (ms >= 240) {
					dip = 0;
					return;
				}
				dip = ms < 90 ? 1 - (1 - Math.max(0, ms) / 90) ** 3 : 1 - ((ms - 90) / 150) ** 2;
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
	const settle = $derived(landT < 0 || landT > 0.2 ? 0 : -SYMBOL_SIZE * 0.03 * turboK * Math.sin((landT / 0.2) * Math.PI) * (1 - landT / 0.2));
	const columnX = $derived(getSymbolX(props.reelIndex));
</script>

<Container
	x={columnX}
	y={BOARD_SIZES.height / 2 - dip * SYMBOL_SIZE * 0.1 + settle + phaseY}
	pivot={{ x: columnX, y: BOARD_SIZES.height / 2 }}
	scale={{ x: 1 + squash * 0.5, y: 1 - squash }}
	alpha={1 - 0.3 * Math.min(1, speed / 4.4)}
	{filters}
>
	{@render props.children()}
</Container>
