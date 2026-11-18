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
	import SymbolClip, { clipDuration, symbolClip } from './SymbolClip.svelte';

	type Props = {
		x?: number;
		y?: number;
		assetKey: string;
		sizeRatios: { width: number; height: number };
		loop?: boolean;
		/** symbol name: plays its authored win clip when one exists (game/anims.json) */
		clip?: string;
		oncomplete?: () => void;
	};

	const props: Props = $props();
	const width = $derived(SYMBOL_SIZE * props.sizeRatios.width);
	const height = $derived(SYMBOL_SIZE * props.sizeRatios.height);
	const cfg = ANIMATION_CONFIG.symbolWin;
	const halo = getHaloTexture();
	const clipMeta = $derived(props.clip ? symbolClip(props.clip) : undefined);

	let t = $state(0); // seconds since the win started

	$effect(() => {
		const loop = props.loop;
		t = 0;
		if (prefersReducedMotion()) {
			t = 1;
			props.oncomplete?.();
			return;
		}
		let running = true;
		let done = false;
		let last = 0;
		let frame = requestAnimationFrame(function tick(ts) {
			if (!running) return;
			t += last ? Math.min((ts - last) / 1000, 0.05) : 0;
			last = ts;
			if (!loop && !done && t * 1000 >= HOLD_MS + EXIT_MS) {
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
	// With an authored clip the hold is the clip itself, then the clip
	// cross-fades back into the static art.
	const HOLD_MS = $derived(clipMeta ? clipDuration(clipMeta) * 1000 : cfg.loopDurationMs * 1.5);
	const EXIT_MS = $derived(clipMeta ? 320 : 260);
	const exitT = $derived(props.loop ? 0 : Math.min(1, Math.max(0, (t * 1000 - HOLD_MS) / EXIT_MS)));
	const exit = $derived(1 - exitT * exitT * (3 - 2 * exitT)); // smoothstep 1 -> 0

	// Entry: damped spring 0 -> 1 with one soft overshoot (~350ms).
	const entry = $derived(1 - Math.exp(-t * 9) * Math.cos(t * 13));
	// Then a slow breath (one cycle per loopDurationMs * 2).
	const breath = $derived((1 - Math.cos((t * 1000 * Math.PI) / cfg.loopDurationMs)) / 2);

	const bodyScale = $derived(1 + (cfg.scaleTo - 1) * (0.6 * entry + 0.4 * breath) * exit);
	const bodyRotation = $derived(
		clipMeta ? 0 : Math.sin((t * 1000 * Math.PI) / cfg.loopDurationMs) * 0.03 * Math.min(1, t * 3) * exit,
	);
	// clip on top while it plays; the static art is kept mounted (pixi-svelte
	// stacks late mounts on top) and only its alpha changes
	const clipAlpha = $derived(clipMeta ? Math.min(1, t / 0.12) * (props.loop ? 1 : exit) : 0);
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
	<Container scale={clipMeta ? 1 + (bodyScale - 1) * 0.5 : bodyScale} rotation={bodyRotation}>
		<Sprite anchor={0.5} key={props.assetKey} {width} {height} alpha={1 - clipAlpha} />
		{#if clipMeta && props.clip}
			<SymbolClip name={props.clip} meta={clipMeta} {width} {height} {t} loop={props.loop} alpha={clipAlpha} />
		{/if}
	</Container>
</Container>
