<script lang="ts">
	/**
	 * Anticipation on a reel that may land the deciding Scatter
	 * (ANIMATION_SPEC.md "cadre du rouleau qui pulse"), in the theatre's own
	 * language instead of a glowing rectangle (pass C: the bulbs are the
	 * board frame's own painted bulbs, OFF/ON per bulb via MarqueeBulbs
	 * set="win" item="anticCol", no Pixi Graphics): two rows of marquee bulbs run
	 * down both edges of the reel's film strip, chasing in the direction of
	 * the spin and speeding up, over a soft pool of light that breathes
	 * (edgeless gradient, lightTextures.getColumnGlowTexture). Fades in, and
	 * fades out once the reel stops, then calls oncomplete (same contract as
	 * the Spine version).
	 */
	import { onMount } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { BaseSprite, Container } from 'pixi-svelte';
	import MarqueeBulbs from './ui/MarqueeBulbs.svelte';

	import { getContext } from '../game/context';
	import type { Reel } from '../game/stateGame.svelte';
	import { SYMBOL_SIZE, REEL_PITCH, BOARD_DIMENSIONS } from '../game/constants';
	import { getSymbolX } from '../game/utils';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { getColumnGlowTexture } from '../game/lightTextures';

	type Props = {
		reel: Reel;
		oncomplete: () => void;
	};

	const props: Props = $props();
	const context = getContext();
	const reduced = prefersReducedMotion();
	const glowTexture = getColumnGlowTexture();

	const HEIGHT = SYMBOL_SIZE * BOARD_DIMENSIONS.y * 1.04;
	const EDGE_X = REEL_PITCH * 0.5; // the dark gap between two film strips

	const appear = new Tween(0, { duration: 260, easing: cubicOut });
	let time = $state(0);
	let ending = false;

	onMount(() => {
		appear.set(1, { duration: reduced ? 0 : 260 });
		if (reduced) return;
		let last = 0;
		let frame = requestAnimationFrame(function tick(ts) {
			time += last ? Math.min((ts - last) / 1000, 0.05) : 0;
			last = ts;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		if (props.reel.reelState.motion === 'stopped' && !ending) {
			ending = true;
			appear.set(0, { duration: reduced ? 0 : 220 }).then(() => props.oncomplete());
		}
	});

	// the chase quickens after the first second of suspense
	const mode = $derived(time > 1.1 ? 'fast' : 'spin');
	const breath = $derived(0.75 + Math.sin(time * 5) * 0.25);

	const board = $derived(context.stateGameDerived.boardLayout());
	const x = $derived(board.x + (getSymbolX(props.reel.reelIndex) - board.width * 0.5) * board.scale);

</script>

<Container {x} y={board.y} scale={board.scale} alpha={appear.current}>
	<BaseSprite
		texture={glowTexture}
		anchor={0.5}
		width={REEL_PITCH * 1.25}
		height={HEIGHT * 1.1}
		alpha={breath}
		blendMode="add"
	/>
	{#each [-1, 1] as side (side)}
		<Container x={side * EDGE_X}>
			<MarqueeBulbs set="win" item="anticCol" width={0} height={HEIGHT} {mode} seed={side > 0 ? 0.5 : 0} />
		</Container>
	{/each}
</Container>
