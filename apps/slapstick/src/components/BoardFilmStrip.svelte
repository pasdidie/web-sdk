<script lang="ts">
	/**
	 * The film strip behind one reel (reel_strip.png), as a TilingSprite that
	 * runs WITH the reel: while the reel spins, its frames and sprocket holes
	 * travel down at the symbols' speed (one film frame per symbol), so the
	 * 3x3 reads as film running through a projector gate instead of pictures
	 * sliding over a still strip. At rest it settles on a whole frame, so it
	 * looks exactly like the static strip.
	 *
	 * reel_strip.png (498x900): frame separators at y 11 / 301 / 595 / 891;
	 * one period (301 -> 595) is tiled.
	 */
	import * as PIXI from 'pixi.js';
	import { onDestroy, onMount } from 'svelte';
	import { getContextParent } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { SYMBOL_SIZE } from '../game/constants';
	import { prefersReducedMotion } from '../game/animationConfig';

	type Props = { reelIndex: number; x: number; y: number; width: number; height: number; tint: number };
	const props: Props = $props();
	const context = getContext();
	const parent = getContextParent();

	const SRC_H = 900;
	const PERIOD_Y0 = 301;
	const PERIOD = 294;

	const base = context.stateApp.loadedAssets?.reel_strip as PIXI.Texture | undefined;
	const tex = base
		? new PIXI.Texture({ source: base.source, frame: new PIXI.Rectangle(base.frame.x, base.frame.y + PERIOD_Y0, base.frame.width, PERIOD) })
		: PIXI.Texture.EMPTY;
	const tile = new PIXI.TilingSprite({ texture: tex, width: 10, height: 10 });
	tile.anchor.set(0.5);
	parent.addToParent(tile);
	onDestroy(() => {
		tile.destroy();
		tex.destroy(false);
	});

	// film offset in strip pixels (source space), accumulated from the reel travel
	let offset = 0;
	onMount(() => {
		const reduced = prefersReducedMotion();
		let lastY: number | null = null;
		let frame = requestAnimationFrame(function tick() {
			const reel = context.stateGame.board[props.reelIndex];
			const sym = reel?.reelState.symbols[0];
			const y = sym ? sym.symbolY() : 0;
			if (!reduced && lastY !== null) {
				const dy = y - lastY;
				// skip the SDK's re-basing jumps (padding added / removed)
				if (Math.abs(dy) < SYMBOL_SIZE * 0.9) offset += (dy / SYMBOL_SIZE) * PERIOD;
			}
			lastY = y;
			if (reel && reel.reelState.motion === 'stopped') {
				// settle on the nearest whole frame
				const target = Math.round(offset / PERIOD) * PERIOD;
				offset += (target - offset) * 0.25;
				if (Math.abs(target - offset) < 0.5) offset = 0;
			}
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		const k = props.height / SRC_H;
		tile.x = props.x;
		tile.y = props.y;
		tile.width = props.width;
		tile.height = props.height;
		tile.tint = props.tint;
		tile.tileScale.set(props.width / base!.frame.width, k);
	});

	onMount(() => {
		let frame = requestAnimationFrame(function tick() {
			const k = props.height / SRC_H;
			// tile origin is the sprite's top-left; the static art has its 2nd
			// separator at y 301, which is where the period starts
			tile.tilePosition.y = (PERIOD_Y0 + offset) * k;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>
