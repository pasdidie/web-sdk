<script lang="ts">
	/**
	 * Win lettering that lives (user 2026-12-25: "la police est trop statique, les
	 * lumieres ne jouent pas"): forged gold letters (vertical gold gradient, dark
	 * stroke, azure glow) laid out one glyph at a time, so that
	 *   - a light runs along the word (an additive hot copy of each glyph, its
	 *     alpha following a travelling pulse),
	 *   - the glyphs ride a slow wave,
	 *   - the whole word pops when the value grows (count-up ticks).
	 * Shrinks to `maxWidth`. Anchored at its centre.
	 */
	import * as PIXI from 'pixi.js';
	import { onDestroy } from 'svelte';
	import { getContextApp, getContextParent } from 'pixi-svelte';

	import { prefersReducedMotion } from '../game/animationConfig';

	type Props = { text: string; fontSize: number; maxWidth: number; x?: number; y?: number; tone?: 'gold' | 'azure' };
	const props: Props = $props();
	const app = getContextApp();
	const parent = getContextParent();
	const reduced = prefersReducedMotion();

	const root = new PIXI.Container();
	parent.addToParent(root);

	const gradient = (size: number, tone: 'gold' | 'azure') => {
		const g = new PIXI.FillGradient({ type: 'linear', start: { x: 0, y: 0 }, end: { x: 0, y: 1 }, textureSpace: 'local' });
		const stops = tone === 'azure' ? [0xeaf8ff, 0x8fd6ff, 0x2f8fff, 0x0b3d8a] : [0xfff6d8, 0xffd36b, 0xd98a1f, 0x7a3a0a];
		stops.forEach((c, i) => g.addColorStop(i / (stops.length - 1), c));
		return g;
	};
	type Glyph = { base: PIXI.Text; hot: PIXI.Text; x: number };
	let glyphs: Glyph[] = [];
	let builtFor = '';
	let width = 0;

	const build = (text: string, size: number, tone: 'gold' | 'azure') => {
		for (const g of glyphs) {
			g.base.destroy();
			g.hot.destroy();
		}
		glyphs = [];
		const style = new PIXI.TextStyle({
			fontFamily: 'Barlow Condensed, sans-serif',
			fontWeight: '700',
			fontSize: size,
			fill: gradient(size, tone),
			stroke: { color: 0x1a0d04, width: Math.max(4, size * 0.09), join: 'round' },
			dropShadow: { color: tone === 'azure' ? 0x2f8fff : 0x3fb6ff, blur: size * 0.18, distance: 0, alpha: 0.9, angle: 0 },
			padding: size * 0.3,
		});
		const hotStyle = new PIXI.TextStyle({ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: '700', fontSize: size, fill: 0xffffff, padding: size * 0.3 });
		let x = 0;
		const gap = size * 0.03;
		for (const ch of [...text]) {
			const base = new PIXI.Text({ text: ch, style });
			const hot = new PIXI.Text({ text: ch, style: hotStyle });
			base.anchor.set(0.5);
			hot.anchor.set(0.5);
			hot.blendMode = 'add';
			hot.tint = tone === 'azure' ? 0x9fe3ff : 0xfff0c0;
			const w = PIXI.CanvasTextMetrics.measureText(ch, hotStyle).width;
			glyphs.push({ base, hot, x: x + w / 2 });
			x += w + gap;
			root.addChild(base, hot);
		}
		width = x - gap;
		for (const g of glyphs) g.x -= width / 2;
		builtFor = `${text}|${size}|${tone}`;
	};

	let clock = 0;
	let pop = 0;
	let last = '';
	const frame = (dt: number) => {
		const tone = props.tone ?? 'gold';
		const key = `${props.text}|${props.fontSize}|${tone}`;
		if (key !== builtFor) {
			if (last && props.text !== last) pop = 1;
			last = props.text;
			build(props.text, props.fontSize, tone);
		}
		clock += dt;
		pop = Math.max(0, pop - dt * 5);
		const fit = width > props.maxWidth ? props.maxWidth / width : 1;
		const k = fit * (1 + 0.06 * pop);
		root.scale.set(k);
		root.position.set(props.x ?? 0, props.y ?? 0);
		const n = Math.max(1, glyphs.length);
		const head = ((clock * 0.7) % 1.6) - 0.3; // the light runs left -> right, then rests
		glyphs.forEach((g, i) => {
			const u = i / n;
			const wave = reduced ? 0 : Math.sin(clock * 3.2 - u * 5) * props.fontSize * 0.035;
			g.base.position.set(g.x, wave);
			g.hot.position.set(g.x, wave);
			const d = Math.abs(u - head);
			g.hot.alpha = reduced ? 0 : Math.max(0, 1 - d / 0.14) * 0.75 + 0.06 * Math.sin(clock * 5 + i);
			const s = 1 + (reduced ? 0 : 0.05 * Math.max(0, 1 - d / 0.14));
			g.base.scale.set(s);
			g.hot.scale.set(s);
		});
	};

	const tick = (t: PIXI.Ticker) => frame(Math.min(t.deltaMS, 50) / 1000);
	let attached: PIXI.Ticker | undefined;
	$effect(() => {
		const ticker = app.stateApp.pixiApplication?.ticker;
		if (ticker && ticker !== attached) {
			attached?.remove(tick);
			ticker.add(tick);
			attached = ticker;
		}
	});
	onDestroy(() => {
		attached?.remove(tick);
		root.destroy({ children: true });
	});
</script>
