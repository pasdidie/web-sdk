<script lang="ts">
	/**
	 * Win state of the single-layer symbols (H1-H3, L1-L3): the symbol steps
	 * into the spotlight. A soft lamp halo (lightTextures.ts) fades in behind
	 * it, the symbol pops in with a springy overshoot, then breathes and rocks
	 * gently while the line is shown; the losing symbols are dimmed elsewhere
	 * (symbolDim), so the contrast does the highlighting.
	 * Replaced the original glow outline + diagonal white sweep: on square
	 * Gemini art they traced the card's edges and read as a cheap effect.
	 * One rAF clock drives everything (no chained tweens, no filters).
	 */
	import { BaseSprite, Container, Sprite } from 'pixi-svelte';

	import { SYMBOL_SIZE } from '../game/constants';
	import { ANIMATION_CONFIG, prefersReducedMotion } from '../game/animationConfig';
	import { getHaloTexture } from '../game/lightTextures';
	import SymbolParts, { PART_SYMBOLS } from './SymbolParts.svelte';

	type Props = {
		x?: number;
		y?: number;
		assetKey: string;
		sizeRatios: { width: number; height: number };
		loop?: boolean;
		delayMs?: number;
		oncomplete?: () => void;
	};

	const props: Props = $props();
	const width = $derived(SYMBOL_SIZE * props.sizeRatios.width);
	const height = $derived(SYMBOL_SIZE * props.sizeRatios.height);
	const cfg = ANIMATION_CONFIG.symbolWin;
	const halo = getHaloTexture();

	// round 4 (#7): the winners of a line step forward one after the other (60 ms
	// per reel, delayMs): the clock starts negative and the gesture waits at rest
	let raw = $state(0); // seconds since the win started (negative while delayed)
	const t = $derived(Math.max(0, raw));

	$effect(() => {
		const loop = props.loop;
		raw = -(props.delayMs ?? 0) / 1000;
		if (prefersReducedMotion()) {
			raw = 1;
			props.oncomplete?.();
			return;
		}
		let running = true;
		let done = false;
		let last = 0;
		let frame = requestAnimationFrame(function tick(ts) {
			if (!running) return;
			raw += last ? Math.min((ts - last) / 1000, 0.05) : 0;
			last = ts;
			if (!loop && !done && raw * 1000 >= HOLD_MS + EXIT_MS) {
				done = true;
				props.oncomplete?.();
			}
			frame = requestAnimationFrame(tick);
		});
		return () => {
			running = false;
			cancelAnimationFrame(frame);
		};
	});

	// Non-looped win: hold, then ease every offset back to rest before
	// handing over to the static sprite, so the swap is invisible (it used to
	// cut from ~1.1x with a lit halo straight to the plain card).
	const HOLD_MS = cfg.loopDurationMs * 1.2; // one clean gesture, under a second with the exit
	const EXIT_MS = 260;
	const exitT = $derived(props.loop ? 0 : Math.min(1, Math.max(0, (t * 1000 - HOLD_MS) / EXIT_MS)));
	const exit = $derived(1 - exitT * exitT * (3 - 2 * exitT)); // smoothstep 1 -> 0

	// Entry: damped spring 0 -> 1 with one soft overshoot (~350ms).
	const entry = $derived(1 - Math.exp(-t * 9) * Math.cos(t * 13));
	// Then a slow breath (one cycle per loopDurationMs * 2).
	const breath = $derived((1 - Math.cos((t * 1000 * Math.PI) / cfg.loopDurationMs)) / 2);

	// symbols with their own gesture (SymbolParts) only get a soft pop, no rock
	const hasParts = $derived(PART_SYMBOLS.has(props.assetKey));
	// winners step forward to ~117% (entry spring) and breathe around 112-117%
	const bodyScale = $derived(1 + (cfg.scaleTo - 1) * (0.75 * entry + 0.25 * breath) * exit);
	const bodyRotation = $derived(hasParts ? 0 : Math.sin((t * 1000 * Math.PI) / cfg.loopDurationMs) * 0.03 * Math.min(1, t * 3) * exit);
	const haloAlpha = $derived(Math.min(1, t * 4) * (0.35 + breath * 0.25) * exit);
	const haloScale = $derived(1.2 + breath * 0.12);
</script>

<Container x={props.x} y={props.y}>
	<BaseSprite
		texture={halo}
		anchor={0.5}
		width={width * haloScale}
		height={height * haloScale}
		alpha={haloAlpha}
		blendMode="add"
	/>
	<Container scale={bodyScale} rotation={bodyRotation}>
		{#if hasParts}
			<SymbolParts assetKey={props.assetKey} {width} {height} t={props.loop ? t % 1.6 : t} {exit} />
		{:else}
			<Sprite anchor={0.5} key={props.assetKey} {width} {height} />
		{/if}
	</Container>
</Container>
