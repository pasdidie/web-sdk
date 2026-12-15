<script lang="ts">
	/**
	 * The SLAPSTICK theatre marquee sign hanging at the top of the machine
	 * (user: "le logo plus grand et avec des lumières"). Its bulbs are painted
	 * into the sign (tools/assets/build_marquee.py: two Gemini edits of the title
	 * logo, identical except the lights); every bulb's own light patch (glowing
	 * glass + the light it throws on the silver frame) is added over the sign
	 * with its own animated intensity:
	 *   - base: a chase running round the frame (1 lit in 3) with a rare twinkle;
	 *   - free spins: gala, all lit with a wave running round;
	 *   - wins: everything up and the chase quickens.
	 * The sign hangs from its two chains (pivot above the top edge) and sways
	 * gently; a hop on big wins. Reduced motion: steady, no sway.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount, onDestroy } from 'svelte';
	import PixiAttach from './util/PixiAttach.svelte';
	import { createBulbLayer } from '../game/bulbLayer';
	import { BaseSprite, Container, Sprite, getContextApp } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';
	import marquee from '../game/marquee.json';

	type Props = { x: number; y: number; width: number };
	const props: Props = $props();
	const context = getContext();
	const app = getContextApp();
	const still = prefersReducedMotion();

	const W = marquee.size[0];
	const H = marquee.size[1];
	const scale = $derived(props.width / W);
	type Bulb = { frame: number[]; at: number[]; c: number[] };
	const bulbs = marquee.bulbs as Bulb[];

	const textures = $derived.by(() => {
		const atlas = app.stateApp.loadedAssets?.marquee_lights as PIXI.Texture | undefined;
		if (!atlas) return [] as PIXI.Texture[];
		return bulbs.map((b) => new PIXI.Texture({ source: atlas.source, frame: new PIXI.Rectangle(b.frame[0], b.frame[1], b.frame[2], b.frame[3]) }));
	});

	let excite = 0;
	let exciteTarget = 0;
	let hop = $state(0);
	let hopX = 0;
	let hopV = 0;
	context.eventEmitter.subscribeOnMount({
		winShow: () => {
			exciteTarget = 1;
			if (!still) hopV -= 60;
		},
		winHide: () => (exciteTarget = 0),
	});

	const gala = $derived(context.stateGame.gameType === 'freegame');
	// perf: plain time + an imperative bulb layer; only the sign's pose is reactive
	let time = 0;
	let sway = $state(0);
	const level = new Float32Array(bulbs.length).fill(0.5);
	const bulbLayer = createBulbLayer();
	$effect(() => {
		bulbLayer.build(textures);
		textures.forEach((_, i) => {
			const b = bulbs[i];
			bulbLayer.place(i, b.at[0], b.at[1], b.frame[2], b.frame[3]);
		});
	});
	onDestroy(() => bulbLayer.destroy());

	const target = (i: number) => {
		if (still) return 0.85;
		const n = bulbs.length;
		if (gala) return 0.6 + 0.4 * (0.5 + 0.5 * Math.sin((i / n) * Math.PI * 8 - time * (3 + excite * 4)));
		const step = Math.floor(time * (3 + excite * 6));
		const chase = (i + step) % 3 === 0 ? 1 : 0.3; // round 4 (art lead: the logo read dull): the bulbs at rest glow, the chase runs over them
		const twinkle = Math.sin(i * 12.9898 + time * 0.9) > 0.993 ? 0.9 : 0;
		return Math.min(1, Math.max(chase, twinkle, excite * 0.9));
	};

	onMount(() => {
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			if (!still) time += dt;
			const goal = Math.max(exciteTarget, context.stateGame.winSpotlight ? 0.8 : 0);
			excite += (goal - excite) * (1 - Math.exp(-4 * dt));
			// sign hop: a damped spring
			hopV += (-hopX * 90 - hopV * 9) * dt;
			hopX += hopV * dt;
			const hq = Math.abs(hopX) < 0.02 && Math.abs(hopV) < 0.05 ? 0 : Math.round(hopX * 50) / 50;
			if (hq !== hop) hop = hq;
			const n = Math.min(bulbs.length, bulbLayer.count);
			for (let i = 0; i < n; i++) {
				const t = target(i);
				const cur = level[i];
				const v = cur + (t - cur) * (1 - Math.exp(-(t > cur ? 30 : 12) * dt));
				level[i] = v;
				bulbLayer.light(i, v * 1.4);
			}
			const sw = still ? 0 : Math.sin(time * 0.9) * 0.012 + Math.sin(time * 2.3) * 0.004 + excite * Math.sin(time * 5) * 0.01;
			sway = Math.round(sw * 4000) / 4000;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	// hangs from its chains: pivot well above the sign's top edge

</script>

<Container x={props.x} y={props.y + hop * scale} rotation={sway} {scale}>
	<!-- local origin = the pivot above the sign's top-centre -->
	<Container x={-W / 2} y={0}>
		<Sprite key="marquee_sign" x={0} y={0} width={W} height={H} />
		<PixiAttach object={bulbLayer.layer} />
	</Container>
</Container>
