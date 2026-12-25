<script lang="ts">
	/**
	 * The game logo, "AZURE ANVIL" forged in 3D (tools/blender/logo3d.py, packed by
	 * tools/assets/pack_frames.py): a light sweep runs across the gold every few
	 * seconds and the azure rim breathes. Anchored like a Sprite (anchor x/y).
	 */
	import { Container, Sprite } from 'pixi-svelte';
	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';

	type Props = { width: number; anchor?: { x: number; y: number }; x?: number; y?: number };
	const props: Props = $props();
	const context = getContext();
	const N = 24;
	const RATIO = 274 / 480;
	const FPS = 20;
	const HOLD = 4.5;
	const reduced = prefersReducedMotion();

	let t = $state(0);
	$effect(() => {
		if (reduced) return;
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
	const cycle = N / FPS + HOLD;
	const frame = $derived.by(() => {
		const p = t % cycle;
		return p < N / FPS ? Math.floor(p * FPS) % N : 0;
	});
	const key = $derived(`logo3d_${frame}`);
	const loaded = $derived(!!context.stateApp?.loadedAssets?.[key]);
	const w = $derived(props.width);
	const h = $derived(props.width * RATIO);
	const ax = $derived(props.anchor?.x ?? 0.5);
	const ay = $derived(props.anchor?.y ?? 0.5);
	const breath = $derived(0.5 + 0.5 * Math.sin(t * 1.9));
</script>

{#if loaded}
	<Container x={(props.x ?? 0) + (0.5 - ax) * w} y={(props.y ?? 0) + (0.5 - ay) * h}>
		<Sprite {key} anchor={0.5} width={w} height={h} />
		<!-- the rune rim breathes: additive copy tinted azure -->
		<Sprite {key} anchor={0.5} width={w * 1.01} height={h * 1.02} tint={0x2f8fff} blendMode="add" alpha={reduced ? 0 : 0.08 + 0.12 * breath} />
	</Container>
{:else}
	<Sprite key="logo" anchor={props.anchor ?? 0.5} x={props.x ?? 0} y={props.y ?? 0} width={w} height={w / 2} />
{/if}
