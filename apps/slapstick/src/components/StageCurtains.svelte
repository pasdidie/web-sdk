<script lang="ts">
	/**
	 * The side drapes of the base (and portrait base) theatre, drawn ABOVE the
	 * painted backdrop, its lights and the board frame (Game.svelte mounts this
	 * right after BoardFrame), so whatever renders in the `behind` slot — the
	 * stage rats — runs on the boards in front of the frame base and footlights
	 * yet slips truly BEHIND the cloth at both ends of the stage.
	 * Draw order: backdrop + lights + frame -> behind (rats) -> drapes -> board,
	 * Pip, UI. The free-spins theatre keeps its drapes inside BackgroundSprite
	 * (its film garlands and their bulbs hang in front of the cloth).
	 * `behind` gets the theatre rect (canvas px of the painting, art px ->
	 * canvas: x + px * w / artW).
	 */
	import type { Snippet } from 'svelte';
	import { Container } from 'pixi-svelte';
	import { Tween } from 'svelte/motion';

	import CurtainCloth from './CurtainCloth.svelte';
	import type { BgRect } from './StageLife.svelte';
	import { getContext } from '../game/context';
	import curtains from '../game/curtains.json';

	type Props = { behind?: Snippet<[{ theatre: 'base' | 'portrait'; rect: BgRect }]> };
	const props: Props = $props();

	const context = getContext();
	const canvas = $derived(context.stateLayoutDerived.canvasSizes());
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	const showBase = $derived(context.stateGame.gameType === 'basegame');
	// plain container + own fade: FadeContainer re-parents late, which put the
	// drapes on top of Pip and the marquee (pixi-svelte: insertion order = draw order)
	const fade = new Tween(1, { duration: 1000 });
	$effect(() => {
		fade.set(showBase ? 1 : 0);
	});

	const rectOf = (artW: number, artH: number): BgRect => {
		const ratio = artW / artH;
		const byWidth = { width: canvas.width, height: canvas.width / ratio };
		const size = byWidth.height >= canvas.height ? byWidth : { width: canvas.height * ratio, height: canvas.height };
		return { x: canvas.width / 2 - size.width / 2, y: canvas.height / 2 - size.height / 2, w: size.width, h: size.height, artW, artH };
	};
	const name = $derived(portrait ? 'bg_theatre_portrait' : 'bg_theatre');
	const rect = $derived(portrait ? rectOf(768, 1376) : rectOf(1376, 768));

	type Theatre = { pieces: { key: string; x: number; y: number; w: number; h: number; side: string; rod: number; pins: number[][]; folds?: number[] }[] };
	const T = curtains as unknown as Record<string, Theatre>;
</script>

<!-- mounted with its siblings (no {#if loaded}: pixi-svelte appends late mounts on top
     of everything; the cloth waits for its texture by itself) -->
<Container alpha={fade.current} visible={fade.current > 0.001}>
		{#key name}
			<Container>
				{#if props.behind}{@render props.behind({ theatre: portrait ? 'portrait' : 'base', rect })}{/if}
			</Container>
			{#each T[name].pieces as piece, i (piece.key)}
				<CurtainCloth {piece} ox={rect.x} oy={rect.y} scale={rect.w / rect.artW} phase={i * 1.9 + (piece.side === 'right' ? 2.3 : 0)} />
			{/each}
		{/key}
</Container>
