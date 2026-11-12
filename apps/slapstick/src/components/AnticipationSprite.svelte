<script lang="ts">
	/**
	 * Anticipation on a reel that may land the deciding Scatter
	 * (ANIMATION_SPEC.md "cadre du rouleau qui pulse"), in the theatre's own
	 * language instead of a glowing rectangle: two rows of marquee bulbs run
	 * down both edges of the reel's film strip, chasing in the direction of
	 * the spin and speeding up, over a soft pool of light that breathes
	 * (edgeless gradient, lightTextures.getColumnGlowTexture). Fades in, and
	 * fades out once the reel stops, then calls oncomplete (same contract as
	 * the Spine version).
	 */
	import { onMount } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { BaseSprite, Container, Graphics } from 'pixi-svelte';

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
	const BULB_GAP = 24;
	const BULBS = Math.floor(HEIGHT / BULB_GAP);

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

	// chase speeds up over the first two seconds of suspense
	const chase = $derived(time * (6 + Math.min(time, 2) * 4));
	const breath = $derived(0.75 + Math.sin(time * 5) * 0.25);

	const board = $derived(context.stateGameDerived.boardLayout());
	const x = $derived(board.x + (getSymbolX(props.reel.reelIndex) - board.width * 0.5) * board.scale);

	const draw = (g: import('pixi.js').Graphics) => {
		for (const side of [-1, 1]) {
			for (let i = 0; i < BULBS; i++) {
				const y = -HEIGHT / 2 + (i + 0.5) * (HEIGHT / BULBS);
				// every third bulb lit, the pattern travelling downwards
				const lit = ((i - Math.floor(chase)) % 3 + 3) % 3 === 0;
				const bx = side * EDGE_X;
				if (lit) g.circle(bx, y, 9).fill({ color: 0xffffff, alpha: 0.16 });
				g.circle(bx, y, lit ? 4.2 : 3).fill({ color: lit ? 0xfffbe8 : 0x8f8a80, alpha: lit ? 1 : 0.8 });
			}
		}
	};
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
	<Graphics draw={(g) => draw(g)} />
</Container>
