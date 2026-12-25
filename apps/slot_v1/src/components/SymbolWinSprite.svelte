<script lang="ts">
	/**
	 * Win animation of the single-layer symbols (H1-H4, L1-L5): every object does
	 * its own thing in under a second (user 2026-12-25: wins need more animation,
	 * no light band swept over a still image):
	 *   H1 hammer    winds up, then strikes down with a squash
	 *   H2 helmet    hops, lands, shakes its horns
	 *   H3 shield    spins round on its vertical axis (3D turn with shading)
	 *   H4 anvil     is lifted and slams down, heavy
	 *   L1 tongs     pinch twice, the hot iron flares
	 *   L2 crystal   floats up, sways, glows
	 *   L3 coin      flips on its vertical axis
	 *   L4 horseshoe swings like a pendulum from its top
	 *   L5 bellows   squeeze and puff
	 * The flare is an additive copy of the same painting (never a mask or a white bar).
	 * With `loop` (line still on show) the motion repeats every PERIOD ms; otherwise
	 * it plays once and calls oncomplete.
	 */
	import { Container, Sprite } from 'pixi-svelte';

	import { SYMBOL_SIZE } from '../game/constants';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { MOTIONS, REST, clamp, type Pose } from '../game/symbolMotion';

	type Props = {
		x?: number;
		y?: number;
		assetKey: string;
		sizeRatios: { width: number; height: number };
		loop?: boolean;
		oncomplete?: () => void;
	};

	const props: Props = $props();
	const width = $derived(SYMBOL_SIZE * props.sizeRatios.width);
	const height = $derived(SYMBOL_SIZE * props.sizeRatios.height);
	const id = $derived(props.assetKey.replace(/^sym_/, '').replace(/_.*$/, ''));

	const DUR = 900;
	const PERIOD = 1500;

	let t = $state(0);
	$effect(() => {
		const reduced = prefersReducedMotion();
		if (reduced) {
			props.oncomplete?.();
			return;
		}
		let raf = 0;
		let start = 0;
		let done = false;
		const loop = (now: number) => {
			if (!start) start = now;
			t = now - start;
			if (!props.loop && t >= DUR && !done) {
				done = true;
				t = DUR;
				props.oncomplete?.();
				return;
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	});

	const pose = $derived.by((): Pose => {
		const m = MOTIONS[id];
		if (!m) return REST;
		const local = props.loop ? t % PERIOD : t;
		const p = clamp(local / DUR);
		// the whole win also reads bigger (the line is about these symbols)
		const base = { ...REST, ...m(p) };
		const lift = props.loop ? 1.08 : 1 + 0.08 * Math.sin(clamp(t / DUR) * Math.PI);
		return { ...base, sx: base.sx * lift, sy: base.sy * lift };
	});
	// pivot offset so a rotation/squash happens about the chosen anchor
	const px = $derived((pose.ax - 0.5) * width);
	const py = $derived((pose.ay - 0.5) * height);
</script>

<Container x={(props.x ?? 0) + px + pose.x * SYMBOL_SIZE} y={(props.y ?? 0) + py + pose.y * SYMBOL_SIZE} rotation={pose.r} scale={{ x: pose.sx, y: pose.sy }}>
	<Sprite anchor={{ x: pose.ax, y: pose.ay }} key={props.assetKey} {width} {height} />
	{#if pose.flare > 0.02}
		<Sprite anchor={{ x: pose.ax, y: pose.ay }} key={props.assetKey} {width} {height} blendMode="add" alpha={Math.min(0.55, pose.flare * 0.5)} />
	{/if}
</Container>
