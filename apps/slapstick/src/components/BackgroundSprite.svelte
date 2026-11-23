<script lang="ts">
	/**
	 * Picture-palace backdrop, cover-fitted to the canvas: bg_theatre (base
	 * game), bg_free (gala night, free spins), bg_theatre_portrait (portrait
	 * base). Each theatre is drawn in layers (tools/assets/build_curtains.py):
	 *   1. plate      the painting, with the wall behind the drapes filled in
	 *                 from a curtain-less edit (seen when the cloth swings away);
	 *   2. behindCurtains SLOT — actors that must appear from / disappear behind
	 *                 the curtains (e.g. rats crossing the stage) mount here, via
	 *                 the `behindCurtains` snippet prop: it receives the theatre
	 *                 rect { x, y, w, h, artW, artH } (canvas px of the painting;
	 *                 art px -> canvas: x + px * w / artW). Call curtainGust()
	 *                 (game/curtains.ts) when they pass a drape;
	 *   3. curtains   one CurtainCloth per drape (mass-spring cloth on a mesh);
	 *   4. front      what hangs in front of the drapes (film garlands, ribbons);
	 *   5. lights     StageLife: the painted bulbs' animated light.
	 * Impulses: a billow on wins (winShow), a ripple when free spins start.
	 */
	import type { Snippet } from 'svelte';
	import { Container, Rectangle, Sprite } from 'pixi-svelte';
	import StageLife, { type BgRect } from './StageLife.svelte';
	import CurtainCloth from './CurtainCloth.svelte';
	import { FadeContainer } from 'components-pixi';
	import { SECOND } from 'constants-shared/time';

	import { getContext } from '../game/context';
	import { curtainGust } from '../game/curtains';
	import curtains from '../game/curtains.json';

	type Props = { behindCurtains?: Snippet<[{ theatre: 'base' | 'free' | 'portrait'; rect: BgRect }]> };
	const props: Props = $props();

	const context = getContext();
	const showBase = $derived(context.stateGame.gameType === 'basegame');
	const showFree = $derived(context.stateGame.gameType === 'freegame');
	const canvas = $derived(context.stateLayoutDerived.canvasSizes());
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');

	const cover = (artW: number, artH: number) => {
		const ratio = artW / artH;
		const byWidth = { width: canvas.width, height: canvas.width / ratio };
		return byWidth.height >= canvas.height ? byWidth : { width: canvas.height * ratio, height: canvas.height };
	};
	const rectOf = (artW: number, artH: number): BgRect => {
		const size = cover(artW, artH);
		return { x: canvas.width / 2 - size.width / 2, y: canvas.height / 2 - size.height / 2, w: size.width, h: size.height, artW, artH };
	};

	const baseName = $derived(portrait ? 'bg_theatre_portrait' : 'bg_theatre');
	const baseRect = $derived(portrait ? rectOf(768, 1376) : rectOf(1376, 768));
	const freeRect = $derived(rectOf(1376, 768));

	type Theatre = { pieces: { key: string; x: number; y: number; w: number; h: number; side: string; rod: number; pins: number[][] }[]; front: boolean };
	const T = curtains as unknown as Record<string, Theatre>;

	context.eventEmitter.subscribeOnMount({
		winShow: () => curtainGust('both', 0.55, -1),
		freeSpinIntroShow: () => curtainGust('both', 0.8, 1),
	});
</script>

{#snippet theatre(name: string, rect: BgRect, which: 'base' | 'free' | 'portrait')}
	{@const s = rect.w / rect.artW}
	<Sprite key={`${name}_plate`} x={rect.x} y={rect.y} width={rect.w} height={rect.h} />
	<Container>
		{#if props.behindCurtains}{@render props.behindCurtains({ theatre: which, rect })}{/if}
	</Container>
	{#each T[name].pieces as piece, i (piece.key)}
		<CurtainCloth {piece} ox={rect.x} oy={rect.y} scale={s} phase={i * 1.9 + (piece.side === 'right' ? 2.3 : 0)} />
	{/each}
	{#if T[name].front}
		<Sprite key={`${name}_front`} x={rect.x} y={rect.y} width={rect.w} height={rect.h} />
	{/if}
	<StageLife theatre={which} {rect} />
{/snippet}

<Rectangle {...canvas} backgroundColor={0x0d0d0d} zIndex={-3} />

<!-- textures arrive with the main bundle: no sprite before that (no console noise) -->
{#if context.stateApp.loaded}
	<FadeContainer show={showBase} duration={SECOND} zIndex={-2}>
		{#key baseName}
			{@render theatre(baseName, baseRect, portrait ? 'portrait' : 'base')}
		{/key}
	</FadeContainer>

	<FadeContainer show={showFree} duration={SECOND} zIndex={-1}>
		{@render theatre('bg_free', freeRect, 'free')}
	</FadeContainer>
{/if}
