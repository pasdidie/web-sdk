<script lang="ts">
	/**
	 * Real-asset replacement for Background.svelte (Spine demo art). Layers
	 * our own bg_{base,free}_{far,mid,near}.png with a slow parallax drift on
	 * mid/near, per ANIMATION_SPEC.md section 3 "Ambiance: Parallaxe".
	 */
	import { Tween } from 'svelte/motion';
	import { sineInOut } from 'svelte/easing';
	import { Rectangle, Sprite } from 'pixi-svelte';
	import { FadeContainer } from 'components-pixi';
	import { SECOND } from 'constants-shared/time';

	import AmbientEmbers from './AmbientEmbers.svelte';
	import LitPlane from './LitPlane.svelte';
	import { fx } from '../game/fx';
	import { cubicOut } from 'svelte/easing';
	import { getContext } from '../game/context';
	import { ANIMATION_CONFIG, prefersReducedMotion } from '../game/animationConfig';

	const context = getContext();
	// Only mount a Sprite once its texture is loaded (avoids load-time
	// 'key not found in loadedAssets' console errors).
	const hasAsset = (key: string) => !!context.stateApp?.loadedAssets?.[key];
	const showBase = $derived(context.stateGame.gameType === 'basegame');
	const showFree = $derived(context.stateGame.gameType === 'freegame');
	const canvas = $derived(context.stateLayoutDerived.canvasSizes());
	const cfg = ANIMATION_CONFIG.parallax;

	const midX = new Tween(0, { easing: sineInOut, duration: 6000 });
	const nearX = new Tween(0, { easing: sineInOut, duration: 4000 });

	let running = true;

	const runDrift = async (tween: Tween<number>) => {
		while (running) {
			await tween.set(cfg.driftRangePx);
			if (!running) break;
			await tween.set(-cfg.driftRangePx);
		}
	};

	$effect(() => {
		running = true;
		if (!prefersReducedMotion()) {
			runDrift(midX);
			runDrift(nearX);
		}
		return () => {
			running = false;
		};
	});

	const overWidth = $derived(canvas.width * 1.1);

	// forge flare: the painted fires blaze up with the game (hammer strike on spin,
	// heavy reel landings, big wins), then settle back to their own flicker
	const flare = new Tween(0, { duration: 900, easing: cubicOut });
	const blaze = (v: number) => {
		flare.set(Math.max(flare.current, v), { duration: 90 }).then(() => flare.set(0, { duration: 1100 }));
	};
	$effect(() =>
		fx.subscribe((e) => {
			if (e.kind === 'forgeStrike') blaze(0.8);
			else if (e.kind === 'reelLand' && e.heavy) blaze(0.5);
			else if (e.kind === 'bigWinStart') blaze(1);
			else if (e.kind === 'mascotCheer') blaze(0.6);
		}),
	);
	// a spin starts = the hammer strike (the mascot rig listens to the same event)
	let wasSpinning = false;
	$effect(() => {
		const spinning = context.stateGame.board.some((r) => r.reelState.motion !== 'stopped');
		if (spinning && !wasSpinning) fx.emit({ kind: 'forgeStrike' });
		wasSpinning = spinning;
	});
</script>

<Rectangle {...canvas} backgroundColor={0x000000} zIndex={-3} />

<FadeContainer show={showBase} duration={SECOND} zIndex={-2}>
	<LitPlane plane="bg_base_far" x={canvas.width / 2} y={canvas.height / 2} width={canvas.width} height={canvas.height} flare={flare.current} />
	<LitPlane plane="bg_base_mid" x={canvas.width / 2 + midX.current} y={canvas.height / 2} width={overWidth} height={canvas.height} flare={flare.current} />
	{#if hasAsset('bg_base_near')}
	<Sprite anchor={0.5} x={canvas.width / 2 + nearX.current} y={canvas.height / 2} width={overWidth} height={canvas.height} key="bg_base_near" />
	{/if}
</FadeContainer>

<FadeContainer show={showFree} duration={SECOND} zIndex={-1}>
	<LitPlane plane="bg_free_far" x={canvas.width / 2} y={canvas.height / 2} width={canvas.width} height={canvas.height} flare={flare.current} />
	<LitPlane plane="bg_free_mid" x={canvas.width / 2 + midX.current} y={canvas.height / 2} width={overWidth} height={canvas.height} flare={flare.current} />
	{#if hasAsset('bg_free_near')}
	<Sprite anchor={0.5} x={canvas.width / 2 + nearX.current} y={canvas.height / 2} width={overWidth} height={canvas.height} key="bg_free_near" />
	{/if}
</FadeContainer>

<AmbientEmbers />
