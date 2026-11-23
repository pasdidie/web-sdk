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
	import { onMount } from 'svelte';
	import { BaseSprite, Container, Sprite, getContextApp } from 'pixi-svelte';

	import { prefersReducedMotion } from '../../game/animationConfig';
	import meta from '../../game/uiMarquee.json';

	type Props = {
		item: string;
		width: number;
		mode: BulbMode;
		seed?: number;
		// draw the base art too (false: lights only, over an art drawn elsewhere)
		base?: boolean;
		tint?: number;
	};
	const props: Props = $props();
	const app = getContextApp();
	const still = prefersReducedMotion();

	type Bulb = { frame: number[]; at: number[]; c: number[] };
	const items = meta.items as Record<string, { size: number[]; bulbs: Bulb[] }>;
	const it = $derived(items[props.item]);
	const W = $derived(it.size[0]);
	const H = $derived(it.size[1]);
	const bulbs = $derived(it.bulbs);
	const scale = $derived(props.width / W);

	const textures = $derived.by(() => {
		const atlas = app.stateApp.loadedAssets?.ui5_lights as PIXI.Texture | undefined;
		if (!atlas) return [] as PIXI.Texture[];
		return bulbs.map((b) => new PIXI.Texture({ source: atlas.source, frame: new PIXI.Rectangle(b.frame[0], b.frame[1], b.frame[2], b.frame[3]) }));
	});

	let level = $state<number[]>([]);
	let time = (props.seed ?? 0) * 7.3;
	let flash = 0;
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
				return 0.22 + 0.85 * head(u - time * 1.6 - s, 5) + 0.6 * head(u - time * 1.6 - s + 0.5, 5);
			case 'spin': {
				const p = u * 3 - time * 2.2 - s;
				return 0.25 + 0.85 * head(p, 4);
			}
			case 'gala':
				return 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(u * Math.PI * 6 - time * 4));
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
			if (mode === 'press' && lastMode !== 'press') flash = 1;
			lastMode = mode;
			flash *= Math.exp(-dt * 5);
			const n = bulbs.length;
			level = bulbs.map((_, i) => {
				const t = Math.min(1.4, target(i, n, mode) + flash * 0.6);
				const cur = level[i] ?? t;
				return cur + (t - cur) * (1 - Math.exp(-(t > cur ? 28 : 9) * dt));
			});
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<Container {scale}>
	<Container x={-W / 2} y={-H / 2}>
		{#if props.base !== false}
			<Sprite key={`ui5_${props.item}`} x={0} y={0} width={W} height={H} tint={props.tint ?? 0xffffff} />
		{/if}
		{#each textures as tex, i (i)}
			{@const b = bulbs[i]}
			{@const l = (level[i] ?? 0) * 2.2}
			<BaseSprite texture={tex} x={b.at[0]} y={b.at[1]} width={b.frame[2]} height={b.frame[3]} alpha={Math.min(1, l)} blendMode="add" />
			<BaseSprite texture={tex} x={b.at[0]} y={b.at[1]} width={b.frame[2]} height={b.frame[3]} alpha={Math.max(0, Math.min(1, l - 1))} blendMode="add" />
		{/each}
	</Container>
</Container>
