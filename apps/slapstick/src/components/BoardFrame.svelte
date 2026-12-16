<script lang="ts" module>
	export type EmitterEventBoardFrame =
		| { type: 'boardFrameGlowShow' }
		| { type: 'boardFrameGlowHide' };
</script>

<script lang="ts">
	/**
	 * The "projection screen" the reels play on: a dark screen plate behind
	 * the 3x3 board and the Art Deco frame_screen around it. During free
	 * spins (boardFrameGlowShow/Hide) the frame gets a soft cream glow, like
	 * a lit marquee.
	 */
	import { onDestroy } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { sineInOut } from 'svelte/easing';
	import { GlowFilter } from 'pixi-filters';
	import { Rectangle } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { BOARD_DIMENSIONS, REEL_PITCH } from '../game/constants';
	import { getSymbolX } from '../game/utils';
	import BoardFilmStrip from './BoardFilmStrip.svelte';
	import FrameNineSlice from './FrameNineSlice.svelte';
	import { FRAME_GEOM, FRAME_TEX } from '../game/stateGame.svelte';

	const context = getContext();
	const board = $derived(context.stateGameDerived.boardLayout());

	// frame_screen.png drawn as a nine-slice with thinner painted borders
	// (pass D, FRAME_GEOM in stateGame): a bigger opening in the same box.
	const openW = $derived(FRAME_GEOM.openW * board.scale);
	const openH = $derived(FRAME_GEOM.openH * board.scale);

	// One film strip per reel (reel_strip.png: three frames = the three rows),
	// separated by darker gaps, so the 3x3 reads as a grid.
	const columns = $derived(
		Array.from({ length: BOARD_DIMENSIONS.x }, (_, reelIndex) => board.x + (getSymbolX(reelIndex) - board.width / 2) * board.scale),
	);

	const glowStrength = new Tween(0, { easing: sineInOut, duration: 600 });
	const glow = new GlowFilter({ color: 0xf2eee4, outerStrength: 0, innerStrength: 0, distance: 18 });
	onDestroy(() => glow.destroy());
	$effect(() => {
		glow.outerStrength = glowStrength.current;
	});

	context.eventEmitter.subscribeOnMount({
		boardFrameGlowShow: () => glowStrength.set(2.2),
		boardFrameGlowHide: () => glowStrength.set(0),
	});
</script>

{#if context.stateLayoutDerived.layoutType() !== 'portrait'}
	<!-- round 5b (B3): black masking over the painted cinema screen beside the
	     narrower frame, like a real screen's side masking -->
	<Rectangle anchor={0.5} x={board.x} y={board.y} width={FRAME_GEOM.visibleH * 1.475 * board.scale} height={FRAME_GEOM.visibleH * 0.985 * board.scale} backgroundColor={0x080808} />
{/if}
<Rectangle
	anchor={0.5}
	x={board.x}
	y={board.y}
	width={openW + 4}
	height={openH + 4}
	backgroundColor={0x070707}
	alpha={0.95}
/>

{#each columns as columnX, reelIndex}
	<!-- the film runs with its reel while it spins (BoardFilmStrip) -->
	<BoardFilmStrip
		{reelIndex}
		x={columnX}
		y={board.y}
		width={REEL_PITCH * 0.94 * board.scale}
		height={board.height * 1.02 * board.scale}
		tint={0x6c6c6c}
	/>
{/each}

<FrameNineSlice
	key="frame_screen"
	x={board.x}
	y={board.y}
	width={FRAME_GEOM.spriteW * board.scale}
	height={FRAME_GEOM.spriteH * board.scale}
	texScale={FRAME_GEOM.texScale * board.scale}
	slice={FRAME_TEX.slice}
	filters={glowStrength.current > 0.01 ? [glow] : []}
/>
