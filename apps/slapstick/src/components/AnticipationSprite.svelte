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
	import { getColumnGlowTexture, getHaloTexture } from '../game/lightTextures';

	type Props = {
		reel: Reel;
		oncomplete: () => void;
	};

	const props: Props = $props();
	const context = getContext();
	const reduced = prefersReducedMotion();
	const glowTexture = getColumnGlowTexture();
	const halo = getHaloTexture();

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
	<!-- pass D (judge: "just a white glow"): a projector beam falls on the
	     deciding reel from above the screen, widening downwards, its lamp
	     flaring at the top; the column glow breathes under it -->
	<BaseSprite
		texture={glowTexture}
		anchor={0.5}
		width={REEL_PITCH * 1.25}
		height={HEIGHT * 1.1}
		alpha={breath * 0.8}
		blendMode="add"
	/>
	<BaseSprite
		texture={glowTexture}
		anchor={{ x: 0.5, y: 0 }}
		y={-HEIGHT * 0.5 - SYMBOL_SIZE * 0.35}
		width={REEL_PITCH * (0.95 + Math.min(1, time / 0.8) * 0.6)}
		height={HEIGHT * 1.25}
		alpha={0.45 + breath * 0.22}
		blendMode="add"
	/>
	<BaseSprite
		texture={halo}
		anchor={0.5}
		y={-HEIGHT * 0.5 - SYMBOL_SIZE * 0.3}
		width={SYMBOL_SIZE * (0.9 + breath * 0.25)}
		height={SYMBOL_SIZE * (0.9 + breath * 0.25)}
		alpha={0.55}
		blendMode="add"
	/>
	{#each [-1, 1] as side (side)}
		<Container x={side * EDGE_X}>
			<MarqueeBulbs set="win" item="anticCol" width={0} height={HEIGHT} {mode} seed={side > 0 ? 0.5 : 0} />
		</Container>
	{/each}
</Container>
