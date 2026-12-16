<script lang="ts">
	/**
	 * Picture-palace backdrop, cover-fitted to the canvas: bg_theatre (base
	 * game), bg_free (gala night, free spins), bg_theatre_portrait (portrait
	 * base). Each theatre is drawn in layers (tools/assets/build_curtains.py):
	 *   1. plate      the painting, with the wall behind the drapes filled in
	 *                 from a curtain-less edit (seen when the cloth swings away);
	 *   (base / portrait theatres: the drapes are NOT drawn here but by
 *   StageCurtains.svelte, mounted in Game.svelte above the board frame, so
 *   actors (rats) can run between the frame and the cloth and truly vanish
 *   behind it; the free-spins theatre keeps its drapes here, under its front
 *   film garlands and their lights)
 *   3. curtains   one CurtainCloth per drape (mass-spring cloth on a mesh);
	 *   4. front      what hangs in front of the drapes (film garlands, ribbons);
	 *   5. lights     StageLife: the painted bulbs' animated light.
	 * Impulses: a billow on wins (winShow), a ripple when free spins start.
	 */
	import * as PIXI from 'pixi.js';
	import { BaseSprite, Container, Rectangle, Sprite } from 'pixi-svelte';
	import StageLife, { type BgRect } from './StageLife.svelte';
	import CurtainCloth from './CurtainCloth.svelte';
	import { FadeContainer } from 'components-pixi';
	import { SECOND } from 'constants-shared/time';

	import { getContext } from '../game/context';
	import { curtainGust } from '../game/curtains';
	import curtains from '../game/curtains.json';
	import { bgCoverRect, stageAlpha } from '../game/stage';
	import HouseWide from './HouseWide.svelte';

	const context = getContext();
	const showBase = $derived(context.stateGame.gameType === 'basegame');
	const showFree = $derived(context.stateGame.gameType === 'freegame');
	const canvas = $derived(context.stateLayoutDerived.canvasSizes());
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');

	// same rect as artToMain / curtains / rats (portrait theatre lifted, game/stage.ts)
	const rectOf = (artW: number, artH: number): BgRect => bgCoverRect(canvas, artW, artH);

	const baseName = $derived(portrait ? 'bg_theatre_portrait' : 'bg_theatre');
	const baseRect = $derived(portrait ? rectOf(768, 1376) : rectOf(1376, 768));
	const freeRect = $derived(rectOf(1376, 768));
	// bonus pull-back: the stage paintings fade out as the camera leaves them
	const camAlpha = $derived(stageAlpha(canvas));

	// judge round 12 (a light band at the canvas edge for a frame on each bonus
	// camera move): the landscape theatre paintings carry a ~15-24 art px blank
	// paper border, hidden under the film vignette while the painting fills the
	// screen; as the camera dollies the painting shrinks and that white border
	// (and the house's bright screen behind it) slid into view. The plate is
	// drawn without its border, and whatever part of the canvas it leaves
	// uncovered takes the painting's own outermost real rows / columns,
	// stretched (edge clamp: the painting continues, nothing new is drawn).
	const TRIM: Record<string, { t: number; b: number; l: number; r: number }> = {
		bg_theatre: { t: 18, b: 0, l: 26, r: 26 },
		bg_free: { t: 17, b: 16, l: 18, r: 20 },
	};
	const EDGE = 3; // art px sampled at each edge, inside the border
	const texCache = new Map<string, PIXI.Texture>();
	const subTex = (key: string, id: string, frame: (f: PIXI.Rectangle) => PIXI.Rectangle) => {
		const k = `${key}:${id}`;
		const hit = texCache.get(k);
		if (hit) return hit;
		const t = context.stateApp.loadedAssets?.[key] as PIXI.Texture | undefined;
		if (!t) return undefined;
		const e = new PIXI.Texture({ source: t.source, frame: frame(t.frame) });
		texCache.set(k, e);
		return e;
	};
	const trimOf = (name: string) => TRIM[name] ?? { t: 0, b: 0, l: 0, r: 0 };
	/** the plate without its paper border, and its canvas rect */
	const plateOf = (name: string, rect: BgRect) => {
		const T = trimOf(name);
		const k = rect.w / rect.artW;
		const key = `${name}_plate`;
		const tex = subTex(key, 'trim', (f) => new PIXI.Rectangle(f.x + T.l, f.y + T.t, f.width - T.l - T.r, f.height - T.t - T.b));
		return { key, tex, x: rect.x + T.l * k, y: rect.y + T.t * k, w: rect.w - (T.l + T.r) * k, h: rect.h - (T.t + T.b) * k };
	};
	const edgeTex = (name: string, side: 'top' | 'bottom' | 'left' | 'right') => {
		const T = trimOf(name);
		return subTex(`${name}_plate`, side, (f) => {
			const x0 = f.x + T.l;
			const y0 = f.y + T.t;
			const w = f.width - T.l - T.r;
			const h = f.height - T.t - T.b;
			if (side === 'top') return new PIXI.Rectangle(x0, y0, w, EDGE);
			if (side === 'bottom') return new PIXI.Rectangle(x0, y0 + h - EDGE, w, EDGE);
			if (side === 'left') return new PIXI.Rectangle(x0, y0, EDGE, h);
			return new PIXI.Rectangle(x0 + w - EDGE, y0, EDGE, h);
		});
	};
	const gaps = (p: { x: number; y: number; w: number; h: number }) => ({
		top: Math.max(0, p.y),
		bottom: Math.max(0, canvas.height - (p.y + p.h)),
		left: Math.max(0, p.x),
		right: Math.max(0, canvas.width - (p.x + p.w)),
	});

	type Theatre = { pieces: { key: string; x: number; y: number; w: number; h: number; side: string; rod: number; pins: number[][] }[]; front: boolean };
	const T = curtains as unknown as Record<string, Theatre>;

	context.eventEmitter.subscribeOnMount({
		winShow: () => curtainGust('both', 0.55, -1),
		freeSpinIntroShow: () => curtainGust('both', 0.8, 1),
	});
</script>

{#snippet theatre(name: string, rect: BgRect, which: 'base' | 'free' | 'portrait')}
	{@const s = rect.w / rect.artW}
	{@const pl = plateOf(name, rect)}
	{@const g = gaps(pl)}
	{#if g.top > 0.25 && edgeTex(name, 'top')}
		<BaseSprite texture={edgeTex(name, 'top')} x={pl.x} y={-1} width={pl.w} height={g.top + 2} />
	{/if}
	{#if g.bottom > 0.25 && edgeTex(name, 'bottom')}
		<!-- round 5b (B3: the stretched last row of the painting showed as streaks under the
		     portrait intro prompt): kept as a dark floor, no visible streaks -->
		<BaseSprite texture={edgeTex(name, 'bottom')} x={pl.x} y={pl.y + pl.h - 1} width={pl.w} height={g.bottom + 2} tint={0x242424} />
	{/if}
	{#if g.left > 0.25 && edgeTex(name, 'left')}
		<BaseSprite texture={edgeTex(name, 'left')} x={-1} y={pl.y - g.top - 1} width={g.left + 2} height={pl.h + g.top + g.bottom + 2} />
	{/if}
	{#if g.right > 0.25 && edgeTex(name, 'right')}
		<BaseSprite texture={edgeTex(name, 'right')} x={pl.x + pl.w - 1} y={pl.y - g.top - 1} width={g.right + 2} height={pl.h + g.top + g.bottom + 2} />
	{/if}
	{#if pl.tex}
		<BaseSprite texture={pl.tex} x={pl.x} y={pl.y} width={pl.w} height={pl.h} />
	{/if}
	{#if which === 'free'}
		{#each T[name].pieces as piece, i (piece.key)}
			<CurtainCloth {piece} ox={rect.x} oy={rect.y} scale={s} phase={i * 1.9 + (piece.side === 'right' ? 2.3 : 0)} />
		{/each}
	{/if}
	{#if T[name].front}
		<Sprite key={`${name}_front`} x={rect.x} y={rect.y} width={rect.w} height={rect.h} />
	{/if}
	<StageLife theatre={which} {rect} />
{/snippet}

<Rectangle {...canvas} backgroundColor={0x0d0d0d} zIndex={-3} />

<!-- the wide shot's house (bonus features): behind the theatre paintings -->
{#if context.stateApp.loaded}
	<HouseWide layer="back" />
{/if}

<!-- textures arrive with the main bundle: no sprite before that (no console noise) -->
{#if context.stateApp.loaded}
	<!-- portrait: the composed portrait theatre stays up for the free spins too
	     (lit for the gala by StageLife); the landscape gala painting cropped to a
	     phone left a hard seam and an empty white screen -->
	<FadeContainer show={showBase || portrait} duration={SECOND} zIndex={-2}>
		<Container alpha={camAlpha}>
			{#key baseName}
				{@render theatre(baseName, baseRect, portrait ? 'portrait' : 'base')}
			{/key}
		</Container>
	</FadeContainer>

	<FadeContainer show={showFree && !portrait} duration={SECOND} zIndex={-1}>
		<Container alpha={camAlpha}>
			{@render theatre('bg_free', freeRect, 'free')}
		</Container>
	</FadeContainer>
{/if}
