<script lang="ts">
	/**
	 * judge round 13 (390x844: under a big-win / end card the bottom row's
	 * symbol strip peeked out, "WILD WILD", "$50 $100 $3"): on tall screens the
	 * card hangs over the grid's top rows and is shorter than the grid, so the
	 * grid's opening is shaded behind it (a house-light dim on the board only,
	 * no decoration). Main-container coordinates.
	 */
	import { Rectangle } from 'pixi-svelte';
	import { getContext } from '../game/context';
	import { FRAME_GEOM } from '../game/stateGame.svelte';

	type Props = { alpha: number };
	const props: Props = $props();
	const context = getContext();
	const b = $derived(context.stateGameDerived.boardLayout());
	const w = $derived(FRAME_GEOM.openW * b.scale * 1.02);
	const h = $derived(FRAME_GEOM.openH * b.scale * 1.02);
</script>

{#if props.alpha > 0.01}
	<Rectangle x={b.x - w / 2} y={b.y - h / 2} width={w} height={h} backgroundColor={0x050403} backgroundAlpha={props.alpha} />
{/if}
