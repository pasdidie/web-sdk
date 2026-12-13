<script lang="ts" module>
	export type Theatre = 'base' | 'free' | 'portrait';
	export type BgRect = { x: number; y: number; w: number; h: number; artW: number; artH: number };
</script>

<script lang="ts">
	/**
	 * The theatre's own lights, animated (Stake review 4: "the background is too
	 * static"; user: pasted bulb sprites looked added and incoherent).
	 * The bulbs are PART OF THE PAINTING: each background is now a Gemini edit of
	 * the original with marquee bulbs set into the proscenium band / garlands /
	 * side panels and footlights on the stage lip, all unlit; a second edit of
	 * the same image with every bulb lit gives, per bulb, its own light patch
	 * (ON - OFF: the glowing glass and the light it spills on the carvings),
	 * built by tools/assets/build_stage_lights.py into one additive atlas +
	 * game/stageLights.json. Here every patch is added over the painting with its
	 * own intensity:
	 *   - base: marquee chase around the arch (1 lit in 3, stepping), a rare
	 *     twinkle; footlights breathe softly;
	 *   - free spins (gala): every bulb lit, a wave of extra light running round;
	 *   - wins (winShow / winSpotlight): all lights up, the chase speeds up;
	 *   - the projector's flicker on the screen surround.
	 * Reduced motion: lights steady. Intensities are eased per bulb, so the chase
	 * fades like filaments, never pops.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount, onDestroy } from 'svelte';
	import { BaseSprite, Container, getContextApp } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { getHaloTexture } from '../game/lightTextures';
	import lights from '../game/stageLights.json';
	import { createBulbLayer } from '../game/bulbLayer';
	import PixiAttach from './util/PixiAttach.svelte';

	type Props = { theatre: Theatre; rect: BgRect };
	const props: Props = $props();
	const context = getContext();
	const app = getContextApp();
	const still = prefersReducedMotion();
	const halo = getHaloTexture();
	// lit bulbs give 1.5x the ON-OFF light of the edit (the painted glass is already pale)
	const GAIN = 1.5;

	const BG_NAME: Record<Theatre, string> = {
		base: 'bg_theatre',
		free: 'bg_free',
		portrait: 'bg_theatre_portrait',
	};
	type Bulb = { frame: number[]; at: number[]; c: number[]; foot: boolean };
	const data = $derived((lights as Record<string, { size: number[]; bulbs: Bulb[] }>)[BG_NAME[props.theatre]]);
	const atlasKey = $derived(`stage_lights_${BG_NAME[props.theatre]}`);

	// one sub-texture per bulb patch, cut from the atlas once it is loaded
	const textures = $derived.by(() => {
		const atlas = app.stateApp.loadedAssets?.[atlasKey] as PIXI.Texture | undefined;
		if (!atlas || !data) return [] as PIXI.Texture[];
		return data.bulbs.map(
			(b) => new PIXI.Texture({ source: atlas.source, frame: new PIXI.Rectangle(b.frame[0], b.frame[1], b.frame[2], b.frame[3]) }),
		);
	});

	const sx = $derived(props.rect.w / props.rect.artW);
	const toX = (px: number) => props.rect.x + px * sx;
	const toY = (py: number) => props.rect.y + py * sx;

	// win excitement
	let excite = 0;
	let exciteTarget = 0;
	context.eventEmitter.subscribeOnMount({
		winShow: () => (exciteTarget = 1),
		winHide: () => (exciteTarget = 0),
	});

	// gala lighting: the free-spins theatre, and the portrait theatre during the
	// free spins (portrait keeps its own composed painting, lit for the gala)
	const gala = $derived(props.theatre === 'free' || (props.theatre === 'portrait' && context.stateGame.gameType === 'freegame'));
	// perf: time drives only the spill flicker (rounded) and the bulb layer (imperative)
	let time = 0;
	let spill = $state(0.04);
	let level = new Float32Array(0);
	const bulbLayer = createBulbLayer();
	$effect(() => {
		bulbLayer.build(textures);
		level = new Float32Array(textures.length);
	});
	onDestroy(() => bulbLayer.destroy());

	// target brightness of bulb i (0..1)
	const target = (i: number, b: Bulb, archIndex: number, archCount: number) => {
		if (still) return 0.85;
		if (b.foot) {
			// footlights: a slow breath, each a little out of phase
			return 0.62 + 0.25 * Math.sin(time * 1.4 + i * 0.7) + excite * 0.3;
		}
		if (gala) {
			const wave = 0.5 + 0.5 * Math.sin((archIndex / Math.max(1, archCount)) * Math.PI * 6 - time * (2.6 + excite * 4));
			return 0.55 + 0.45 * wave;
		}
		const step = Math.floor(time * (2.6 + excite * 5));
		const chase = (archIndex + step) % 3 === 0 ? 1 : 0.04;
		const twinkle = Math.sin(archIndex * 12.9898 + time * 0.8) > 0.992 ? 0.85 : 0;
		return Math.min(1, Math.max(chase, twinkle, excite * 0.85));
	};

	onMount(() => {
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			if (!still) time += dt;
			const goal = Math.max(exciteTarget, context.stateGame.winSpotlight ? 0.8 : 0);
			excite += (goal - excite) * (1 - Math.exp(-4 * dt));
			const bulbs = data?.bulbs ?? [];
			const archCount = bulbs.filter((b) => !b.foot).length;
			let a = 0;
			const n = Math.min(bulbs.length, bulbLayer.count);
			const k0 = sx;
			for (let i = 0; i < n; i++) {
				const b = bulbs[i];
				const t = target(i, b, b.foot ? 0 : a, archCount);
				if (!b.foot) a++;
				const cur = level[i];
				// filaments warm up fast and cool a little slower
				const k = t > cur ? 32 : 13;
				const v = cur + (t - cur) * (1 - Math.exp(-k * dt));
				level[i] = v;
				bulbLayer.place(i, toX(b.at[0]), toY(b.at[1]), b.frame[2] * k0, b.frame[3] * k0);
				bulbLayer.light(i, v * GAIN);
			}
			const f = still ? 0.04 : 0.04 + 0.02 * Math.sin(time * 23) * Math.sin(time * 7.3) + (Math.sin(time * 1.3) > 0.97 ? 0.03 : 0);
			const fq = Math.round(f * 400) / 400;
			if (fq !== spill) spill = fq;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	// projector spill around the screen (flicker like an old arc lamp)
	const SCREEN: Record<Theatre, number[]> = {
		base: [388, 168, 990, 550],
		free: [357, 248, 1020, 628],
		portrait: [160, 450, 610, 830],
	};
	const flicker = $derived(spill);
</script>

<!-- projector spill: a soft light around the cinema screen, under the board frame -->
<BaseSprite
	texture={halo}
	anchor={0.5}
	x={toX((SCREEN[props.theatre][0] + SCREEN[props.theatre][2]) / 2)}
	y={toY((SCREEN[props.theatre][1] + SCREEN[props.theatre][3]) / 2)}
	width={(SCREEN[props.theatre][2] - SCREEN[props.theatre][0]) * sx * 1.5}
	height={(SCREEN[props.theatre][3] - SCREEN[props.theatre][1]) * sx * 1.6}
	alpha={flicker}
	blendMode="add"
/>

<!-- the painting's own bulbs: their light patches added with their own intensity -->
<PixiAttach object={bulbLayer.layer} />
