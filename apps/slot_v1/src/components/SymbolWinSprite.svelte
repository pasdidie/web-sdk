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

	type Pose = { x: number; y: number; r: number; sx: number; sy: number; flare: number; ax: number; ay: number };
	const REST: Pose = { x: 0, y: 0, r: 0, sx: 1, sy: 1, flare: 0, ax: 0.5, ay: 0.5 };

	// easing helpers (p in 0..1)
	const clamp = (v: number) => Math.max(0, Math.min(1, v));
	const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
	const outBack = (k: number) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
	const outCubic = (k: number) => 1 - Math.pow(1 - k, 3);
	const inCubic = (k: number) => k * k * k;
	const bump = (p: number, a: number, b: number) => Math.sin(seg(p, a, b) * Math.PI);
	const decay = (p: number, a: number, f: number, d: number) => (p < a ? 0 : Math.sin((p - a) * f) * Math.exp(-(p - a) * d));

	const MOTIONS: Record<string, (p: number) => Partial<Pose>> = {
		// hammer: wind up (rotate back, lift), strike (fast), squash, settle
		H1: (p) => {
			const up = outCubic(seg(p, 0, 0.35));
			const hit = inCubic(seg(p, 0.35, 0.5));
			const r = -0.55 * up * (1 - hit) + 0.22 * hit * (1 - seg(p, 0.5, 1)) + 0.05 * decay(p, 0.5, 40, 9);
			const sq = 0.16 * bump(p, 0.48, 0.66);
			return { r, y: -0.1 * up * (1 - hit), sx: 1 + sq, sy: 1 - sq, flare: bump(p, 0.45, 0.8), ax: 0.3, ay: 0.85 };
		},
		// helmet: crouch, hop, land squash, horn shake
		H2: (p) => {
			const crouch = 0.1 * bump(p, 0, 0.18);
			const jump = bump(p, 0.15, 0.55);
			const land = 0.14 * bump(p, 0.53, 0.68);
			return { y: -0.28 * jump, sx: 1 + crouch + land - 0.06 * jump, sy: 1 - crouch - land + 0.08 * jump, r: 0.12 * decay(p, 0.6, 30, 5), flare: bump(p, 0.2, 0.75), ay: 1 };
		},
		// shield: a full turn on Y (scale x by cos, darker edge-on via flare dip), pop
		H3: (p) => {
			const a = outCubic(seg(p, 0, 0.8)) * Math.PI * 2;
			const c = Math.cos(a);
			return { sx: Math.max(0.06, Math.abs(c)) * (1 + 0.12 * bump(p, 0, 1)), sy: 1 + 0.12 * bump(p, 0, 1), flare: Math.max(0, c) * bump(p, 0.1, 1) };
		},
		// anvil: lift slowly, slam fast, heavy squash, tiny bounce
		H4: (p) => {
			const lift = outCubic(seg(p, 0, 0.4));
			const drop = inCubic(seg(p, 0.4, 0.52));
			const y = -0.22 * lift * (1 - drop) - 0.04 * Math.abs(decay(p, 0.55, 26, 8));
			const sq = 0.2 * bump(p, 0.5, 0.7);
			return { y, sx: 1 + sq, sy: 1 - sq * 0.9, flare: bump(p, 0.5, 0.95), ay: 1 };
		},
		// tongs: two pinches (squeeze x), hot iron flare
		L1: (p) => {
			const pinch = 0.16 * (bump(p, 0.05, 0.35) + bump(p, 0.4, 0.7));
			return { sx: 1 - pinch, sy: 1 + pinch * 0.4, r: 0.1 * Math.sin(p * Math.PI * 2), flare: 0.5 * bump(p, 0.05, 0.35) + bump(p, 0.4, 0.9) };
		},
		// crystal: float up, slow sway, glow
		L2: (p) => {
			const f = bump(p, 0, 1);
			return { y: -0.16 * f, r: 0.14 * Math.sin(p * Math.PI * 2), sx: 1 + 0.1 * f, sy: 1 + 0.1 * f, flare: f };
		},
		// coin: flip on Y, jump a little
		L3: (p) => {
			const a = outCubic(seg(p, 0, 0.75)) * Math.PI * 2;
			const c = Math.cos(a);
			return { sx: Math.max(0.06, Math.abs(c)), y: -0.12 * bump(p, 0, 0.75), flare: Math.max(0, c) * bump(p, 0, 1) };
		},
		// horseshoe: pendulum from the top
		L4: (p) => ({ r: 0.42 * decay(p, 0, 11, 2.6), ax: 0.5, ay: 0.08, flare: bump(p, 0, 0.8) }),
		// bellows: squeeze down, puff (stretch), settle
		L5: (p) => {
			const sq = 0.18 * bump(p, 0, 0.35);
			const puff = 0.14 * bump(p, 0.3, 0.6);
			return { sx: 1 + sq - puff * 0.5, sy: 1 - sq + puff, r: -0.08 * bump(p, 0.3, 0.6), flare: bump(p, 0.3, 0.8), ay: 1 };
		},
	};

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
