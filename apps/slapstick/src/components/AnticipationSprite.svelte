<script lang="ts">
	/**
	 * Real-asset replacement for Anticipation.svelte (Spine per-reel pulse).
	 * A glowing outline over the reel column, pulsing while it's still
	 * spinning, per ANIMATION_SPEC.md "Anticipation": "ralentissement des
	 * rouleaux restants + cadre du rouleau qui pulse". Calls oncomplete once
	 * the reel actually stops (same contract as the Spine version).
	 */
	import { onDestroy } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { sineInOut } from 'svelte/easing';
	import { GlowFilter } from 'pixi-filters';
	import { Rectangle } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import type { Reel } from '../game/stateGame.svelte';
	import { SYMBOL_SIZE, REEL_PITCH, BOARD_DIMENSIONS } from '../game/constants';
	import { getSymbolX } from '../game/utils';
	import { prefersReducedMotion } from '../game/animationConfig';

	type Props = {
		reel: Reel;
		oncomplete: () => void;
	};

	const props: Props = $props();
	const context = getContext();

	// fades in from 0 and back out when the reel stops (no pop on / off)
	const pulse = new Tween(0, { easing: sineInOut, duration: 500 });
	const glow = new GlowFilter({ color: 0xf2eee4, outerStrength: 2.5 });

	// See SymbolWinSprite.svelte -- Container.destroy() doesn't free attached
	// filters, so every anticipation pulse leaks a GlowFilter without this.
	onDestroy(() => glow.destroy());

	let running = true;

	const runPulseLoop = async () => {
		while (running) {
			await pulse.set(1);
			if (!running) break;
			await pulse.set(0.35);
		}
	};

	$effect(() => {
		running = true;
		if (!prefersReducedMotion()) runPulseLoop();
		else pulse.set(0.6, { duration: 0 });
		return () => {
			running = false;
		};
	});

	let ending = false;
	$effect(() => {
		if (props.reel.reelState.motion === 'stopped' && !ending) {
			ending = true;
			running = false;
			pulse.set(0, { duration: prefersReducedMotion() ? 0 : 220 }).then(() => props.oncomplete());
		}
	});
</script>

<Rectangle
	anchor={0.5}
	x={context.stateGameDerived.boardLayout().x +
		(getSymbolX(props.reel.reelIndex) - context.stateGameDerived.boardLayout().width * 0.5) *
			context.stateGameDerived.boardLayout().scale}
	scale={context.stateGameDerived.boardLayout().scale}
	y={context.stateGameDerived.boardLayout().y - SYMBOL_SIZE * 0.06}
	width={REEL_PITCH * 0.92}
	height={SYMBOL_SIZE * BOARD_DIMENSIONS.y}
	borderColor={0xf2eee4}
	borderWidth={5}
	borderAlpha={pulse.current}
	backgroundColor={0xf2eee4}
	backgroundAlpha={pulse.current * 0.12}
	filters={[glow]}
/>
