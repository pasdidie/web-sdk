<script lang="ts" module>
	export type BulbMode = 'idle' | 'hover' | 'press' | 'off' | 'fast' | 'spin' | 'gala';
</script>

<script lang="ts">
	/**
	 * The painted bulbs of one bet-bar marquee piece (tools/assets/build_ui_buttons.py:
	 * two Gemini sheets identical except the lights, ON - OFF cut into one
	 * additive patch per bulb, ordered round the piece). Draws the piece's base
	 * art and every bulb's own light with its own intensity, smoothed like a
	 * filament (fast up, slower down), centred on (0, 0):
	 *   idle   slow breathing chase, phase per piece (seed) so the bar is not in step
	 *   hover  every bulb up
	 *   press  white flash, then a fast chase
	 *   off    unlit (disabled), a faint glow kept on the glass
	 *   fast   quick chase (turbo on)
	 *   spin   three heads running round (autoplay on / a bet playing)
	 *   gala   all lit with a wave (free spins)
	 * Reduced motion: steady, no chase.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount, onDestroy } from 'svelte';
	import PixiAttach from '../util/PixiAttach.svelte';
	import { BaseSprite, Container, Sprite, getContextApp } from 'pixi-svelte';

	import { prefersReducedMotion } from '../../game/animationConfig';
	import { getHaloTexture } from '../../game/lightTextures';
	import uiMeta from '../../game/uiMarquee.json';
	import winMeta from '../../game/winMarquee.json';
	import cardMeta from '../../game/cardMarquee.json';

	type Props = {
		item: string;
		width: number;
		mode: BulbMode;
		seed?: number;
		// draw the base art too (false: lights only, over an art drawn elsewhere)
		base?: boolean;
		tint?: number;
		// 'ui' = bet-bar pieces (uiMarquee.json), 'win' = board win frames (winMarquee.json)
		// 'card' = the big cards' own painted bulbs (cardMarquee.json, tools/assets/build_card_bulbs.py)
		set?: 'ui' | 'win' | 'card';
		// sizing: width (default) or an explicit height for tall pieces
		height?: number;
		// another sprite drawn as the base art (same size and bulb layout), e.g. the lit BUY BONUS face
		baseKey?: string;
	};
	const props: Props = $props();
	const app = getContextApp();
	const still = prefersReducedMotion();

	type Bulb = { frame: number[]; at: number[]; c: number[] };
	const meta = props.set === 'win' ? winMeta : props.set === 'card' ? cardMeta : uiMeta;
	const prefix = props.set === 'win' ? 'win' : props.set === 'card' ? 'card' : 'ui5';
	const items = meta.items as Record<string, { size: number[]; bulbs: Bulb[] }>;
	const it = $derived(items[props.item]);
	const W = $derived(it.size[0]);
	const H = $derived(it.size[1]);
	const bulbs = $derived(it.bulbs);
	const scale = $derived(props.height ? props.height / H : props.width / W);

	const textures = $derived.by(() => {
		const atlas = app.stateApp.loadedAssets?.[`${prefix}_lights`] as PIXI.Texture | undefined;
		if (!atlas) return [] as PIXI.Texture[];
		return bulbs.map((b) => new PIXI.Texture({ source: atlas.source, frame: new PIXI.Rectangle(b.frame[0], b.frame[1], b.frame[2], b.frame[3]) }));
	});

	// perf (review 6): the bulbs are plain Pixi sprites mutated by the tick (was a
	// reactive level array re-allocated every frame and two prop-synced sprites per bulb)
	let level = new Float32Array(0);
	const bulbLayer = new PIXI.Container({ eventMode: 'none' });
	let lo: PIXI.Sprite[] = [];
	let hi: PIXI.Sprite[] = [];
	$effect(() => {
		const tx = textures;
		bulbLayer.removeChildren().forEach((c) => c.destroy());
		lo = [];
		hi = [];
		tx.forEach((tex, i) => {
			const b = bulbs[i];
			const mk = () => {
				const sp = new PIXI.Sprite({ texture: tex, x: b.at[0], y: b.at[1], width: b.frame[2], height: b.frame[3], blendMode: 'add', alpha: 0 });
				bulbLayer.addChild(sp);
				return sp;
			};
			lo.push(mk());
			hi.push(mk());
		});
		level = new Float32Array(tx.length);
	});
	onDestroy(() => bulbLayer.destroy({ children: true }));
	let time = (props.seed ?? 0) * 7.3;
	let flash = 0;
	// activation light show: seconds since the last press (two fast laps then a burst)
	let pressT = 99;
	// soft halo behind the piece (press burst, active toggles, hover)
	let glow = $state(0);
	const halo = getHaloTexture();
	let lastMode: BulbMode = 'idle';

	// chase head: a soft pulse running round the piece (u = position 0..1 round it)
	const head = (u: number, width: number) => {
		const d = Math.abs(((u % 1) + 1) % 1 - 0.5) * 2; // 1 at the head, 0 opposite
		return Math.pow(d, width);
	};

	const target = (i: number, n: number, mode: BulbMode) => {
		if (mode === 'off') return 0.04;
		if (still) return mode === 'hover' || mode === 'press' ? 1 : 0.6;
		const u = i / n;
		const s = props.seed ?? 0;
		switch (mode) {
			case 'hover':
				return 0.92 + 0.08 * Math.sin(time * 9 + i * 1.7);
			case 'press':
			case 'fast':
				// turbo on: a bright floor with two heads racing round
				return 0.4 + 0.9 * head(u - time * 1.8 - s, 5) + 0.7 * head(u - time * 1.8 - s + 0.5, 5);
			case 'spin': {
				// autoplay on / a bet playing: three heads running round
				const p = u * 3 - time * 2.4 - s;
				return 0.38 + 0.95 * head(p, 4);
			}
			case 'gala':
				// judge round 2: BUY BONUS must read as THE lit piece, phone included
				return 0.78 + 0.32 * (0.5 + 0.5 * Math.sin(u * Math.PI * 6 - time * 4));
			default: {
				// slow breathing chase: a dim floor that breathes, one soft head going round
				const breathe = 0.5 + 0.5 * Math.sin(time * 1.3 + s * 6.28);
				return 0.16 + 0.1 * breathe + 0.7 * head(u - time * 0.22 - s, 6);
			}
		}
	};

	onMount(() => {
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			time += dt;
			const mode = props.mode;
			if (mode === 'press' && lastMode !== 'press') pressT = 0;
			// a toggle switched on (turbo / autoplay) gets the same show
			if ((mode === 'fast' || mode === 'spin') && lastMode !== mode && lastMode !== 'press') pressT = 0;
			lastMode = mode;
			pressT += dt;
			// two laps of a lone bright head in 0.36 s, then everything flares and settles
			const lap = pressT < 0.36 && !still;
			if (pressT >= 0.36 && pressT - dt < 0.36) flash = 1;
			flash *= Math.exp(-dt * 4);
			const glowGoal =
				mode === 'off' ? 0 : mode === 'fast' ? 0.72 + 0.2 * Math.sin(time * 6) : mode === 'spin' ? 0.45 + 0.15 * Math.sin(time * 5) : mode === 'hover' ? 0.22 : mode === 'gala' ? 0.42 : 0;
			const g = glow + (Math.max(glowGoal, flash, lap ? 0.7 : 0) - glow) * (1 - Math.exp(-12 * dt));
			// settle exactly (a decaying float re-triggers the reactive halo every frame)
			const gq = g < 0.004 ? 0 : Math.round(g * 200) / 200;
			if (gq !== glow) glow = gq;
			const n = level.length;
			for (let i = 0; i < n; i++) {
				const base = lap ? 0.2 + 1.4 * head(i / n - pressT / 0.18, 8) : target(i, n, mode);
				const t = Math.min(1.6, base + flash * 1.0);
				const cur = level[i];
				const v = cur + (t - cur) * (1 - Math.exp(-(t > cur ? 28 : 9) * dt));
				level[i] = v;
				const l = v * 2.2;
				lo[i].alpha = Math.min(1, l);
				const h = Math.max(0, Math.min(1, l - 1));
				hi[i].alpha = h;
				// round 3 (perf): no per-frame visible toggles (each one rebuilt the whole
				// render instruction set); an alpha-0 sprite just batches
			}
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<Container {scale}>
	<!-- always mounted (pixi-svelte puts sprites mounted later by an {#if} on top) -->
	<BaseSprite texture={halo} anchor={0.5} width={W * 2.1} height={H * 2.1} alpha={Math.min(1, glow * 1.4)} visible={glow > 0.01 && props.set !== 'win' && props.set !== 'card'} blendMode="add" eventMode="none" />
	<Container x={-W / 2} y={-H / 2}>
		{#if props.base !== false}
			<Sprite key={props.baseKey ?? `${prefix}_${props.item}`} x={0} y={0} width={W} height={H} tint={props.tint ?? 0xffffff} />
		{/if}
		<PixiAttach object={bulbLayer} />
	</Container>
</Container>
