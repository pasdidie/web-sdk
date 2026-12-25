<script lang="ts">
	/**
	 * Real-asset replacement for Background.svelte (Spine demo art). Layers
	 * our own bg_{base,free}_{far,mid,near}.png with a slow parallax drift on
	 * mid/near, per ANIMATION_SPEC.md section 3 "Ambiance: Parallaxe".
	 */
	import { Tween } from 'svelte/motion';
	import { sineInOut } from 'svelte/easing';
	import { Container, Rectangle, Sprite } from 'pixi-svelte';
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

	// the whole scene never stands still (user 2026-12-25: "tout fait photo"):
	// a slow camera breath (push in / out, a little sway), smoke wisps crossing
	// between the planes, and forge rays turning behind them
	let t = $state(0);
	$effect(() => {
		if (prefersReducedMotion()) return;
		let raf = 0;
		let last = performance.now();
		const loop = (now: number) => {
			t += Math.min(now - last, 50) / 1000;
			last = now;
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	});
	const camK = $derived(1.03 + 0.022 * Math.sin((t / 13) * Math.PI * 2));
	const camX = $derived(14 * Math.sin((t / 17) * Math.PI * 2));
	const camY = $derived(8 * Math.sin((t / 11) * Math.PI * 2 + 1));
	const WISPS = [
		{ y: 0.32, s: 1.1, v: 18, a: 0.16, p: 0 },
		{ y: 0.58, s: 1.4, v: -12, a: 0.13, p: 0.37 },
		{ y: 0.8, s: 0.9, v: 24, a: 0.18, p: 0.71 },
	];
	const wispX = (w: (typeof WISPS)[number]) => {
		const span = canvas.width * 1.8;
		return (((w.p * span + t * w.v * 3) % span) + span) % span - canvas.width * 0.4;
	};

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
	<Container x={canvas.width / 2 + camX} y={canvas.height / 2 + camY} scale={camK}>
		{#if hasAsset('fx_rays')}
			<Sprite key="fx_rays" anchor={0.5} y={canvas.height * 0.1} width={canvas.width * 1.6} height={canvas.width * 1.6} rotation={t * 0.03} blendMode="add" tint={showFree ? 0x2f8fff : 0xff8a3a} alpha={0.06 + 0.04 * Math.sin(t * 0.7) + flare.current * 0.12} />
		{/if}
		<LitPlane plane="bg_base_far" x={0} y={0} width={canvas.width} height={canvas.height} flare={flare.current} />
		{#if hasAsset('fx_smoke')}
			{#each WISPS as w}
				<Sprite key="fx_smoke" anchor={0.5} x={wispX(w) - canvas.width / 2} y={canvas.height * (w.y - 0.5)} width={canvas.width * 0.7 * w.s} height={canvas.height * 0.35 * w.s} blendMode="add" tint={showFree ? 0x9fd8ff : 0xffd2a0} alpha={w.a * (0.7 + 0.3 * Math.sin(t * 0.5 + w.p * 6))} />
			{/each}
		{/if}
		<LitPlane plane="bg_base_mid" x={midX.current} y={0} width={overWidth} height={canvas.height} flare={flare.current} />
	</Container>
	{#if hasAsset('bg_base_near')}
	<Sprite anchor={0.5} x={canvas.width / 2 + nearX.current + camX * 1.6} y={canvas.height / 2 + camY * 1.4} width={overWidth * (1 + (camK - 1) * 1.5)} height={canvas.height * (1 + (camK - 1) * 1.5)} key="bg_base_near" />
	{/if}
</FadeContainer>

<FadeContainer show={showFree} duration={SECOND} zIndex={-1}>
	<Container x={canvas.width / 2 + camX} y={canvas.height / 2 + camY} scale={camK}>
		{#if hasAsset('fx_rays')}
			<Sprite key="fx_rays" anchor={0.5} y={canvas.height * 0.1} width={canvas.width * 1.6} height={canvas.width * 1.6} rotation={t * 0.03} blendMode="add" tint={showFree ? 0x2f8fff : 0xff8a3a} alpha={0.06 + 0.04 * Math.sin(t * 0.7) + flare.current * 0.12} />
		{/if}
		<LitPlane plane="bg_free_far" x={0} y={0} width={canvas.width} height={canvas.height} flare={flare.current} />
		{#if hasAsset('fx_smoke')}
			{#each WISPS as w}
				<Sprite key="fx_smoke" anchor={0.5} x={wispX(w) - canvas.width / 2} y={canvas.height * (w.y - 0.5)} width={canvas.width * 0.7 * w.s} height={canvas.height * 0.35 * w.s} blendMode="add" tint={showFree ? 0x9fd8ff : 0xffd2a0} alpha={w.a * (0.7 + 0.3 * Math.sin(t * 0.5 + w.p * 6))} />
			{/each}
		{/if}
		<LitPlane plane="bg_free_mid" x={midX.current} y={0} width={overWidth} height={canvas.height} flare={flare.current} />
	</Container>
	{#if hasAsset('bg_free_near')}
	<Sprite anchor={0.5} x={canvas.width / 2 + nearX.current + camX * 1.6} y={canvas.height / 2 + camY * 1.4} width={overWidth * (1 + (camK - 1) * 1.5)} height={canvas.height * (1 + (camK - 1) * 1.5)} key="bg_free_near" />
	{/if}
</FadeContainer>

<AmbientEmbers />
