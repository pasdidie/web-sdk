<script lang="ts">
	/**
	 * Base <-> free spins transition: the forge doors.
	 * The two halves of the painted iron door (door_l / door_r, one Gemini painting
	 * split on its seam) swing shut from the sides, slam together (shake, sparks
	 * along the seam, a blaze of azure through the crack, door_slam), hold, then
	 * part again on the new scene (door_open). `oncovered` fires once the doors
	 * are shut, so the scene swaps (and the bonus intro page appears) behind them;
	 * `oncomplete` fires when they are fully open again.
	 */
	import { onMount } from 'svelte';
	import { cubicIn, cubicInOut } from 'svelte/easing';
	import { Container, Rectangle, Sprite } from 'pixi-svelte';

	import FxParticles from './FxParticles.svelte';
	import type { ParticleSystem } from '../game/particles';
	import { getContext } from '../game/context';
	import { fx } from '../game/fx';
	import { sound } from '../game/sound';
	import { prefersReducedMotion } from '../game/animationConfig';

	type Props = { oncovered?: () => void; oncomplete: () => void };
	const props: Props = $props();
	const context = getContext();
	const canvas = $derived(context.stateLayoutDerived.canvasSizes());

	const T_CLOSE = 420;
	const T_HOLD = 520;
	const T_OPEN = 720;
	const TOTAL = T_CLOSE + T_HOLD + T_OPEN;
	const DOOR_W = 1344;
	const DOOR_H = 1512;

	let t = $state(0);
	let system: ParticleSystem | undefined;
	let texFn: ((key: string) => import('pixi.js').Texture) | undefined;
	let slammed = false;
	let opened = false;

	const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
	// 0 = fully open (off screen), 1 = shut
	const shut = $derived(
		t < T_CLOSE
			? cubicIn(t / T_CLOSE)
			: t < T_CLOSE + T_HOLD
				? 1
				: 1 - cubicInOut(clamp01((t - T_CLOSE - T_HOLD) / T_OPEN)),
	);
	// a small rebound right after the slam
	const rebound = $derived(t > T_CLOSE && t < T_CLOSE + 160 ? Math.sin(((t - T_CLOSE) / 160) * Math.PI) * 0.018 : 0);
	const k = $derived(Math.max(canvas.width / 2 / DOOR_W, canvas.height / DOOR_H) * 1.02);
	const dw = $derived(DOOR_W * k);
	const dh = $derived(DOOR_H * k);
	const cx = $derived(canvas.width / 2);
	const cy = $derived(canvas.height / 2);
	const offset = $derived((1 - shut + rebound) * (dw + 20));
	// azure blaze through the seam, strongest at the slam, fading during the hold
	const seamGlow = $derived(t < T_CLOSE ? 0 : t < T_CLOSE + T_HOLD ? 1 - (t - T_CLOSE) / T_HOLD * 0.6 : 0.4 * (1 - clamp01((t - T_CLOSE - T_HOLD) / 300)));

	const slam = () => {
		sound.players.once.play({ name: 'door_slam' });
		fx.emit({ kind: 'shake', intensity: 16, durationMs: 420 });
		if (system && texFn) {
			for (const dir of [-1, 1])
				system.spawn({
					texture: texFn('fx_spark'),
					x: cx,
					y: cy,
					spreadX: 6,
					spreadY: canvas.height * 0.42,
					count: 40,
					angle: dir < 0 ? Math.PI : 0,
					cone: Math.PI * 0.6,
					speed: [260, 900],
					gravity: 700,
					drag: 0.35,
					life: [500, 1100],
					size: [10, 24],
					tint: [0x3fb8ff, 0xa8e4ff, 0xffd36b, 0xffffff],
					alignToVelocity: true,
					stretch: 2.6,
					blend: 'add',
				});
		}
	};

	onMount(() => {
		if (prefersReducedMotion()) {
			props.oncovered?.();
			props.oncomplete();
			return;
		}
		let raf = 0;
		let last = performance.now();
		const loop = (ts: number) => {
			t += Math.min(ts - last, 50);
			last = ts;
			if (!slammed && t >= T_CLOSE) {
				slammed = true;
				slam();
				props.oncovered?.();
			}
			if (!opened && t >= T_CLOSE + T_HOLD) {
				opened = true;
				sound.players.once.play({ name: 'door_open' });
			}
			if (t >= TOTAL) {
				props.oncomplete();
				return;
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	});
</script>


<Container>
	<Sprite key="door_l" x={cx - dw - offset} y={cy - dh / 2} width={dw} height={dh} />
	<Sprite key="door_r" x={cx + offset} y={cy - dh / 2} width={dw} height={dh} />
	{#if seamGlow > 0.01}
		<Sprite
			key="fx_azure"
			anchor={0.5}
			x={cx + offset * 0}
			y={cy}
			width={canvas.width * 0.12 * (0.6 + seamGlow) + offset * 2}
			height={canvas.height * 1.1}
			alpha={seamGlow * 0.85}
			blendMode="add"
		/>
	{/if}
</Container>

<FxParticles
	max={120}
	onready={(s, tex) => {
		system = s;
		texFn = tex;
	}}
/>
