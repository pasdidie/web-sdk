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
	import { Container, Rectangle, Sprite } from 'pixi-svelte';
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
